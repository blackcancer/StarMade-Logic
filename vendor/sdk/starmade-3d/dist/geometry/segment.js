import { appendStarMadeEncodedCubeGeometryData, createStarMadeEncodedGeometryBuffers, createStarMadeEncodedGeometryFromBuffers, createStarMadeEncodedCubeShapeFaces } from "./starmadeEncodedCube.js";
import { starMadeHitPointsCodeFromByteHp, starMadeResourceOverlay } from "../starmade/blockConfig.js";
import { isAirSegmentBlock, segmentBlockIndex, segmentBlockPosition, segmentKey, STARMADE_SEGMENT_BLOCK_COUNT, STARMADE_SEGMENT_DIM } from "../starmade/segmentData.js";
const faceOffsets = [
    [0, 0, 1],
    [0, 0, -1],
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0]
];
const defaultSegmentLight = [0, 0, 0];
const FRONT = 0;
const BACK = 1;
const TOP = 2;
const BOTTOM = 3;
const RIGHT = 4;
const LEFT = 5;
const STARMADE_CARGO_SPACE_BLOCK_ID = 689;
const STARMADE_CARGO_BUILDMODE_BLOCK_ID = 390;
const JAVA_RANDOM_MULTIPLIER = 0x5deece66dn;
const JAVA_RANDOM_ADDEND = 0xbn;
const JAVA_RANDOM_MASK = (1n << 48n) - 1n;
const oppositeSide = [BACK, FRONT, BOTTOM, TOP, LEFT, RIGHT];
const shapeVisibilityCache = new WeakMap();
export function createStarMadeEncodedSegmentGeometry(options) {
    const target = {
        pass: options.pass ?? "all",
        buffers: createStarMadeEncodedGeometryBuffers(),
        blockCount: 0
    };
    appendStarMadeEncodedSegmentGeometryToTargets(options, [target]);
    return createStarMadeEncodedGeometryFromBuffers(target.buffers);
}
export function createStarMadeEncodedSegmentGeometryBatches(options) {
    const opaque = {
        pass: "opaque",
        buffers: createStarMadeEncodedGeometryBuffers(),
        blockCount: 0
    };
    const blended = {
        pass: "blended",
        buffers: createStarMadeEncodedGeometryBuffers(),
        blockCount: 0
    };
    const _stats = appendStarMadeEncodedSegmentGeometryToTargets(options, [opaque, blended]);
    return {
        opaque: createStarMadeEncodedGeometryFromBuffers(opaque.buffers),
        blended: createStarMadeEncodedGeometryFromBuffers(blended.buffers),
        opaqueBlockCount: opaque.blockCount,
        blendedBlockCount: blended.blockCount,
        totalMeshedBlockCount: opaque.blockCount + blended.blockCount,
        culledBlockCount: _stats.culledBlockCount,
        lodHiddenBlockCount: _stats.lodHiddenBlockCount
    };
}
export function starMadeSegmentGeometryPassForBlock(blockDefinition, block) {
    return isStarMadeSegmentBlockBlended(blockDefinition, block) ? "blended" : "opaque";
}
export function isStarMadeSegmentBlockBlended(blockDefinition, block) {
    if (!blockDefinition || isAirSegmentBlock(block)) {
        return false;
    }
    return blockDefinition.transparent
        || isStarMadeBlendBlockStyle(blockDefinition)
        || isStarMadeBlendedSpecialBlock(blockDefinition, block);
}
function appendStarMadeEncodedSegmentGeometryToTargets(options, targets) {
    const segment = options.segment;
    if (segment.blockCount === 0) {
        return { culledBlockCount: 0, lodHiddenBlockCount: 0 };
    }
    const resolveBlockDefinition = createBlockDefinitionResolver(options.blockDefinitions);
    const resolveSegment = createSegmentResolver(segment, options.neighborSegments);
    const maxBlocks = Math.min(segment.blocks.length, STARMADE_SEGMENT_BLOCK_COUNT);
    const chunkPosition = encodeSegmentPosition(segment);
    let culledBlockCount = 0;
    let lodHiddenBlockCount = 0;
    for (let index = 0; index < maxBlocks; index++) {
        const block = segment.blocks[index];
        if (isAirSegmentBlock(block)) {
            continue;
        }
        const position = segmentBlockPosition(index);
        const blockDefinition = resolveBlockDefinition(block.type);
        if (blockDefinition && blockDefinition.lodShape.length > 0 && blockDefinition.lodShapeStyle !== 1) {
            lodHiddenBlockCount++;
        }
        const context = {
            segment,
            block,
            blockDefinition,
            index,
            x: position.x,
            y: position.y,
            z: position.z
        };
        if (options.isBlockMeshed?.(context) === false) {
            continue;
        }
        const visibleSides = visibleSidesForBlock(options, context, resolveBlockDefinition, resolveSegment);
        if (!visibleSides.some(Boolean)) {
            culledBlockCount++;
            continue;
        }
        const renderPlan = createStarMadeSegmentRenderPlan(blockDefinition, block, index, segment, resolveBlockDefinition);
        const pass = starMadeSegmentGeometryPassForBlock(renderPlan.blockDefinition, block);
        for (const target of targets) {
            if (target.pass !== "all" && target.pass !== pass) {
                continue;
            }
            appendStarMadeEncodedCubeGeometryData(target.buffers, {
                starMadeAtlasLayout: options.starMadeAtlasLayout,
                block: renderPlan.blockDefinition,
                cubePosition: [position.x, position.y, position.z],
                chunkPosition,
                light: resolveBlockValue(options.light, context, defaultSegmentLight),
                occlusion: resolveBlockValue(options.occlusion, context, 31),
                overlay: resolveBlockValue(options.overlay, context, starMadeResourceOverlay(blockDefinition, block.orientation)),
                orientation: renderPlan.orientation,
                slab: renderPlan.slab,
                onlyInBuildMode: renderPlan.onlyInBuildMode,
                textureTypeOffset: renderPlan.textureTypeOffset,
                active: block.active,
                hitPoints: starMadeHitPointsCodeFromByteHp(block.hp),
                visibleSides
            });
            target.blockCount++;
        }
    }
    return { culledBlockCount, lodHiddenBlockCount };
}
function createStarMadeSegmentRenderPlan(blockDefinition, block, dataIndex, segment, resolveBlockDefinition) {
    let renderBlockDefinition = blockDefinition;
    let orientation = normalizeOrientation(block.orientation);
    let slab;
    let onlyInBuildMode;
    let textureTypeOffset;
    if (blockDefinition?.id === STARMADE_CARGO_SPACE_BLOCK_ID) {
        if (orientation === 4) {
            renderBlockDefinition = resolveBlockDefinition(STARMADE_CARGO_BUILDMODE_BLOCK_ID) ?? blockDefinition;
            orientation = TOP;
            onlyInBuildMode = true;
        }
        else {
            const cargoSlab = clampInteger(orientation, 0, 3);
            slab = cargoSlab;
            const randomOffset = starMadeCargoTextureRandomOffset(segment, dataIndex);
            textureTypeOffset = faceOffsets.map((_, side) => (side === TOP || side === BOTTOM ? 0 : cargoSlab) + randomOffset);
            orientation = TOP;
        }
    }
    if (renderBlockDefinition?.resourceInjection !== undefined && renderBlockDefinition.resourceInjection !== "off") {
        orientation = 0;
    }
    return {
        blockDefinition: renderBlockDefinition,
        orientation,
        slab,
        onlyInBuildMode,
        textureTypeOffset
    };
}
function visibleSidesForBlock(options, context, resolveBlockDefinition, resolveSegment) {
    const sourceVisibleSides = sourceVisibleSidesForBlock(context.blockDefinition, context.block.orientation);
    const definition = context.blockDefinition;
    const shape = definition && (definition.slab > 0 || isStarMadeSolidBlockStyle(definition.blockStyle))
        ? shapeVisibility(definition, normalizeOrientation(context.block.orientation)) : undefined;
    const visible = faceOffsets.map((_, side) => {
        if (!sourceVisibleSides[side]) {
            return false;
        }
        const neighborBlock = adjacentBlock(context.segment, context.x, context.y, context.z, side, resolveSegment);
        const neighborBlockDefinition = isAirSegmentBlock(neighborBlock)
            ? undefined
            : resolveBlockDefinition(neighborBlock.type);
        const faceContext = {
            ...context,
            side,
            neighborBlock,
            neighborBlockDefinition
        };
        // A texture side may describe an inclined plane or the inset end of
        // a slab. Neither can be covered by the cell across that boundary.
        return options.isFaceVisible?.(faceContext) ?? (shape?.interior.has(side) || defaultFaceVisible(faceContext));
    });
    // Hepta has a seventh source face, independent of all six neighbours.
    if (shape?.interior.has(6))
        visible.push(true);
    return visible;
}
function sourceVisibleSidesForBlock(blockDefinition, orientation) {
    if (blockDefinition?.blockStyle !== 3) {
        return [true, true, true, true, true, true];
    }
    const visibleSides = [true, true, true, true, true, true];
    const normalizedOrientation = modulo(Math.trunc(orientation), 6);
    if (normalizedOrientation === 2 || normalizedOrientation === 3) {
        visibleSides[2] = false;
        visibleSides[3] = false;
    }
    else if (normalizedOrientation === 0 || normalizedOrientation === 1) {
        visibleSides[0] = false;
        visibleSides[1] = false;
    }
    else {
        visibleSides[4] = false;
        visibleSides[5] = false;
    }
    return visibleSides;
}
function defaultFaceVisible(context) {
    if (isAirSegmentBlock(context.neighborBlock)) {
        return true;
    }
    return !defaultBlockOccludes(context);
}
function defaultBlockOccludes(context) {
    const neighborBlock = context.neighborBlock;
    const neighborDefinition = context.neighborBlockDefinition;
    if (isAirSegmentBlock(neighborBlock) || !neighborDefinition || neighborDefinition.lodShape.length > 0) {
        return false;
    }
    const ownBlended = isStarMadeSegmentBlockBlended(context.blockDefinition, context.block);
    const neighborBlended = isStarMadeSegmentBlockBlended(neighborDefinition, neighborBlock);
    const neighborOrientation = normalizeOrientation(neighborBlock.orientation ?? 0);
    const neighborSlab = neighborDefinition.slab;
    if (neighborSlab > 0) {
        const ownOrientation = normalizeOrientation(context.block.orientation);
        const ownSlab = context.blockDefinition?.slab ?? 0;
        if (ownSlab >= neighborSlab &&
            ownOrientation === neighborOrientation &&
            starMadeSwitchLeftRightSide(neighborOrientation % 6) !== oppositeSide[context.side]) {
            return true;
        }
        if (starMadeSwitchLeftRightSide(neighborOrientation % 6) !== context.side) {
            return false;
        }
    }
    if (ownBlended
        && !neighborBlended
        && isStarMadeCubeBlockStyle(context.blockDefinition.blockStyle)
        && isStarMadeCubeBlockStyle(neighborDefinition.blockStyle)
        && context.blockDefinition.lodShape.length === 0
        && neighborDefinition.lodShape.length === 0) {
        return true;
    }
    if (ownBlended) {
        return neighborBlended;
    }
    if (neighborBlended) {
        return false;
    }
    const blockerSides = starMadeVisibilityBlockerSidesForBlock(neighborDefinition, neighborOrientation);
    if (blockerSides.length > 0) {
        return blockerSides.includes(oppositeSide[context.side]);
    }
    return isFullOpaqueCube(neighborDefinition);
}
function isFullOpaqueCube(blockDefinition) {
    return blockDefinition !== undefined
        && blockDefinition.transparent !== true
        && isStarMadeCubeBlockStyle(blockDefinition.blockStyle)
        && blockDefinition.slab === 0
        && blockDefinition.lodShape.length === 0
        && blockDefinition.lodShapeStyle === 0;
}
function starMadeVisibilityBlockerSidesForBlock(blockDefinition, orientation) {
    if (blockDefinition.slab > 0) {
        return [starMadeSlabVisibilityBlockerSide(orientation)];
    }
    // defaultBlockOccludes has already rejected every named LOD model.
    if (!isStarMadeSolidBlockStyle(blockDefinition.blockStyle)) {
        return [];
    }
    return shapeVisibility(blockDefinition, orientation).blockers;
}
function shapeVisibility(block, orientation) {
    let byOrientation = shapeVisibilityCache.get(block);
    if (!byOrientation) {
        byOrientation = new Map();
        shapeVisibilityCache.set(block, byOrientation);
    }
    const cached = byOrientation.get(orientation);
    if (cached)
        return cached;
    const blockers = [];
    const interior = new Set();
    for (const face of createStarMadeEncodedCubeShapeFaces({ block, orientation })) {
        if (!face.surface)
            continue;
        if (face.fullAxisSide !== null)
            blockers.push(face.fullAxisSide);
        const offset = faceOffsets[face.sourceSide];
        if (!offset || !face.vertices.every(([x, y, z]) => x * offset[0] + y * offset[1] + z * offset[2] === 1)) {
            interior.add(face.sourceSide);
        }
    }
    const result = { blockers, interior };
    byOrientation.set(orientation, result);
    return result;
}
function starMadeSlabVisibilityBlockerSide(orientation) {
    return starMadeSwitchLeftRightSide(oppositeSide[modulo(Math.trunc(orientation), 6)]);
}
function starMadeSwitchLeftRightSide(side) {
    if (side === LEFT) {
        return RIGHT;
    }
    if (side === RIGHT) {
        return LEFT;
    }
    return side;
}
function isStarMadeSolidBlockStyle(blockStyle) {
    return blockStyle === 1 || blockStyle === 2 || blockStyle === 4 || blockStyle === 5;
}
function isStarMadeBlendBlockStyle(blockDefinition) {
    return blockDefinition.blockStyle === 3 || (blockDefinition.lodShape.length > 0 && blockDefinition.lodShapeStyle === 1);
}
function isStarMadeBlendedSpecialBlock(blockDefinition, _block) {
    return blockDefinition.id === STARMADE_CARGO_SPACE_BLOCK_ID;
}
function isStarMadeCubeBlockStyle(blockStyle) {
    return blockStyle === 0 || blockStyle === 6;
}
function adjacentBlock(segment, x, y, z, side, resolveSegment) {
    const offset = faceOffsets[side];
    let blockX = x + offset[0];
    let blockY = y + offset[1];
    let blockZ = z + offset[2];
    let segmentX = segment.x;
    let segmentY = segment.y;
    let segmentZ = segment.z;
    if (blockX < 0) {
        blockX += STARMADE_SEGMENT_DIM;
        segmentX -= STARMADE_SEGMENT_DIM;
    }
    else if (blockX >= STARMADE_SEGMENT_DIM) {
        blockX -= STARMADE_SEGMENT_DIM;
        segmentX += STARMADE_SEGMENT_DIM;
    }
    if (blockY < 0) {
        blockY += STARMADE_SEGMENT_DIM;
        segmentY -= STARMADE_SEGMENT_DIM;
    }
    else if (blockY >= STARMADE_SEGMENT_DIM) {
        blockY -= STARMADE_SEGMENT_DIM;
        segmentY += STARMADE_SEGMENT_DIM;
    }
    if (blockZ < 0) {
        blockZ += STARMADE_SEGMENT_DIM;
        segmentZ -= STARMADE_SEGMENT_DIM;
    }
    else if (blockZ >= STARMADE_SEGMENT_DIM) {
        blockZ -= STARMADE_SEGMENT_DIM;
        segmentZ += STARMADE_SEGMENT_DIM;
    }
    const neighborSegment = resolveSegment(segmentX, segmentY, segmentZ);
    return neighborSegment?.blocks[segmentBlockIndex(blockX, blockY, blockZ)];
}
function createBlockDefinitionResolver(source) {
    const cache = new Map();
    return (blockType) => {
        if (cache.has(blockType)) {
            return cache.get(blockType);
        }
        const blockDefinition = resolveBlockDefinition(source, blockType);
        cache.set(blockType, blockDefinition);
        return blockDefinition;
    };
}
function resolveBlockDefinition(source, blockType) {
    if (!source) {
        return undefined;
    }
    if (typeof source === "function") {
        return source(blockType);
    }
    if (Array.isArray(source)) {
        const definitions = source;
        const indexedDefinition = definitions[blockType];
        if (indexedDefinition?.id === blockType) {
            return indexedDefinition;
        }
        return definitions.find((candidate) => candidate.id === blockType);
    }
    return source.get(blockType);
}
function createSegmentResolver(segment, source) {
    const centerKey = segmentKey(segment.x, segment.y, segment.z);
    if (!source) {
        return (x, y, z) => (segmentKey(x, y, z) === centerKey ? segment : undefined);
    }
    if (typeof source === "function") {
        return (x, y, z) => segmentKey(x, y, z) === centerKey ? segment : source(x, y, z);
    }
    if (Array.isArray(source)) {
        const segmentMap = new Map();
        for (const candidate of source) {
            segmentMap.set(segmentKey(candidate.x, candidate.y, candidate.z), candidate);
        }
        segmentMap.set(centerKey, segment);
        return (x, y, z) => segmentMap.get(segmentKey(x, y, z));
    }
    return (x, y, z) => segmentKey(x, y, z) === centerKey
        ? segment
        : source.get(segmentKey(x, y, z));
}
function encodeSegmentPosition(segment) {
    return [
        normalizeEncodedSegmentCoordinate(segment.x, "segment.x"),
        normalizeEncodedSegmentCoordinate(segment.y, "segment.y"),
        normalizeEncodedSegmentCoordinate(segment.z, "segment.z")
    ];
}
function normalizeEncodedSegmentCoordinate(value, name) {
    if (!Number.isInteger(value) || value % STARMADE_SEGMENT_DIM !== 0) {
        throw new Error(`${name} must be a block-coordinate segment origin aligned to ${STARMADE_SEGMENT_DIM}, got ${value}`);
    }
    const chunkCoordinate = value / STARMADE_SEGMENT_DIM;
    if (chunkCoordinate < -128 || chunkCoordinate > 127) {
        throw new Error(`${name} chunk coordinate must be an integer between -128 and 127, got ${chunkCoordinate}`);
    }
    return chunkCoordinate + 128;
}
function resolveBlockValue(value, context, fallback) {
    if (value === undefined) {
        return fallback;
    }
    if (typeof value === "function") {
        return value(context);
    }
    return value;
}
function normalizeOrientation(value) {
    return modulo(Math.trunc(value), 24);
}
function modulo(value, divisor) {
    return ((value % divisor) + divisor) % divisor;
}
function clampInteger(value, min, max) {
    return Math.max(min, Math.min(max, Math.trunc(value)));
}
function starMadeCargoTextureRandomOffset(segment, dataIndex) {
    const segmentHash = javaVector3iHash(segment.x, segment.y, segment.z);
    const seed = BigInt(segmentHash + 1) * BigInt(dataIndex);
    return javaRandomNextInt(seed, 5) * 4;
}
function javaVector3iHash(x, y, z) {
    let result = javaInt(Math.trunc(x) ^ (Math.trunc(x) >>> 16));
    result = javaInt(Math.imul(15, result) + (Math.trunc(y) ^ (Math.trunc(y) >>> 16)));
    result = javaInt(Math.imul(15, result) + (Math.trunc(z) ^ (Math.trunc(z) >>> 16)));
    return result;
}
function javaRandomNextInt(seed, bound) {
    let state = (seed ^ JAVA_RANDOM_MULTIPLIER) & JAVA_RANDOM_MASK;
    while (true) {
        state = (state * JAVA_RANDOM_MULTIPLIER + JAVA_RANDOM_ADDEND) & JAVA_RANDOM_MASK;
        const bits = Number(state >> 17n);
        const value = bits % bound;
        if (bits - value + (bound - 1) >= 0) {
            return value;
        }
    }
}
function javaInt(value) {
    return value | 0;
}
//# sourceMappingURL=segment.js.map