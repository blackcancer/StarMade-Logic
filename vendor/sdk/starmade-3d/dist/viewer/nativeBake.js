import { BufferAttribute, BufferGeometry, DataTexture, IntType, LinearFilter } from 'three';
import { createStarMadeEncodedSegmentGeometryBatches } from '../geometry/segment.js';
import { applyStarMadeBlockLightToEncodedCubeGeometry, bakeStarMadeFaceLighting } from '../geometry/blockLightGeometry.js';
import { createStarMadeSegmentBlockLightScene } from '../starmade/blockLightScene.js';
import { createStarMadeSurfaceLightSampler } from '../starmade/blockLighting.js';
import { starMadeSegmentBlockInstanceKey, createStarMadeLodOcclusionResolver } from '../starmade/lodInstancing.js';
import { STARMADE_SEGMENT_DIM } from '../starmade/segmentData.js';
export function nativeBakeInput(options) {
    const { entities, layout, blockDefinitions, lodBlocks: segmentLodBlocks, prototypes } = options;
    const renderedLodBlockKeys = new Set(segmentLodBlocks
        .filter((entry) => prototypes.has(entry.modelReference.name))
        .map((entry) => entry.key));
    const resolve = createStarMadeLodOcclusionResolver(prototypes);
    const triangles = new Map();
    for (const entry of segmentLodBlocks) {
        const faces = resolve(entry);
        if (faces)
            triangles.set(entry.key, faces);
    }
    return { entities, layout, blockDefinitions, renderedLodBlockKeys, triangles, occlusionFloor: options.sun.occlusionFloor };
}
export function nativeSurface(lighting) {
    const crystalCells = new Set(lighting.occupied.filter(block => block.blockDefinition.name === "Ice Crystal")
        .map(block => block.gridPosition.join(",")));
    const emissionPoints = source => source.position && crystalCells.has(source.position.join(","))
        ? [[.3, .3, .3], [-.3, -.3, .3], [-.3, .3, -.3], [.3, -.3, -.3]] : [[0, 0, 0]];
    return { emissionPoints, surfaceLight: createStarMadeSurfaceLightSampler(lighting.volume, { bounceAlbedo: 0.65, emissionPoints }) };
}
export function unpackBatch(data) {
    const geometry = new BufferGeometry();
    for (const [name, array, size] of data.attributes)
        geometry.setAttribute(name, new BufferAttribute(array, size));
    const packed = geometry.getAttribute('ivert');
    packed.gpuType = IntType;
    geometry.setAttribute('starMadeVertex', packed);
    geometry.setIndex(new BufferAttribute(data.indices, 1));
    geometry.userData = data.metadata;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const { data: bytes, width, height } = data.atlas;
    const faceLightMap = new DataTexture(bytes, width, height);
    faceLightMap.minFilter = faceLightMap.magFilter = LinearFilter;
    faceLightMap.needsUpdate = true;
    return { geometry, faceLightMap };
}
export function bakeNativeBlueprint(input) {
    const { entities: sceneEntities, blockDefinitions, layout, renderedLodBlockKeys } = input;
    const lighting = createStarMadeSegmentBlockLightScene({
        entities: sceneEntities, blockDefinitions, rayCount: 128,
        modelOcclusion: ({ entityName, segment, blockIndex }) => input.triangles.get(starMadeSegmentBlockInstanceKey(entityName, segment, blockIndex))
    });
    const { emissionPoints, surfaceLight } = nativeSurface(lighting);
    const directSurfaceLight = createStarMadeSurfaceLightSampler(lighting.volume, { emissionPoints });
    const detailedLightCells = new Set();
    for (const { blockDefinition, gridPosition: [x, y, z] } of lighting.occupied) {
        if (!blockDefinition.slab && !/^Grate/.test(blockDefinition.lodShape))
            continue;
        for (let dz = -1; dz <= 1; dz++)
            for (let dy = -1; dy <= 1; dy++)
                for (let dx = -1; dx <= 1; dx++) {
                    detailedLightCells.add(`${x + dx},${y + dy},${z + dz}`);
                }
    }
    const emitterCells = new Set(lighting.occupied.filter(block => block.blockDefinition.lightSource)
        .map(block => block.gridPosition.join(",")));
    // Shape descriptors repeat per orientation. Preserve their exact values and
    // share repeated descriptors across the structured clone boundary.
    const shapes = new Map();
    const batches = sceneEntities.flatMap(entity => entity.segments.map(segment => {
        const segmentBatches = createStarMadeEncodedSegmentGeometryBatches({
            segment,
            blockDefinitions,
            neighborSegments: entity.segments,
            starMadeAtlasLayout: layout,
            isBlockMeshed: (context) => !renderedLodBlockKeys.has(starMadeSegmentBlockInstanceKey(entity.name, context.segment, context.index))
        });
        const blockLightOrigin = [
            segment.x - STARMADE_SEGMENT_DIM / 2 + entity.offset[0],
            segment.y - STARMADE_SEGMENT_DIM / 2 + entity.offset[1],
            segment.z - STARMADE_SEGMENT_DIM / 2 + entity.offset[2]
        ];
        function pack(geometry) {
            if (!geometry.getAttribute('position').count)
                return;
            const faceLightMap = bakeStarMadeFaceLighting(geometry, blockLightOrigin, {
                volume: lighting.volume, volumeShift: lighting.shift,
                sample: directSurfaceLight,
                refine: (grid) => detailedLightCells.has(grid.join(",")) && !emitterCells.has(grid.join(","))
            });
            applyStarMadeBlockLightToEncodedCubeGeometry(geometry, blockLightOrigin, {
                volume: lighting.volume,
                volumeShift: lighting.shift,
                surfaceLight,
                faceLightAtlas: true,
                occlusionFloor: input.occlusionFloor
            });
            const attributes = [];
            for (const [name, attribute] of Object.entries(geometry.attributes)) {
                if (name !== 'starMadeVertex')
                    attributes.push([name, attribute.array, attribute.itemSize]);
            }
            geometry.userData.starMadeShapeFaces = geometry.userData.starMadeShapeFaces.map((face) => {
                const key = JSON.stringify(face);
                if (!shapes.has(key))
                    shapes.set(key, face);
                return shapes.get(key);
            });
            return { attributes, indices: geometry.index.array, metadata: geometry.userData, atlas: faceLightMap.image };
        }
        const { opaque, blended, culledBlockCount, lodHiddenBlockCount } = segmentBatches;
        return { opaque: pack(opaque), blended: pack(blended), culledBlockCount, lodHiddenBlockCount, blockLightOrigin };
    }));
    return { lighting, batches, renderedLodBlockKeys };
}
//# sourceMappingURL=nativeBake.js.map