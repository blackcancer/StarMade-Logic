import { createStarMadeEncodedSegmentGeometryBatches } from '../geometry/segment.js';
import { segmentBlockPosition } from '../starmade/segmentData.js';
import { segmentsFromBlocks } from './model.js';
/** Rebuild native cube/slab/wedge geometry from the filtered logical occupancy, restoring cut faces. */
export function buildInspectionSegments(document, entityId, predicate = () => true, options = {}) {
    const entity = document.entity(entityId);
    if (!entity)
        throw new Error('Unknown entity');
    const segments = segmentsFromBlocks(entity.blocks.filter(b => predicate({ ref: { entityId, position: b.position }, state: b.state })));
    const built = [];
    try {
        for (const segment of segments)
            built.push({ origin: [segment.x, segment.y, segment.z], batches: createStarMadeEncodedSegmentGeometryBatches({ ...options, segment, neighborSegments: segments }) });
    }
    catch (error) {
        for (const entry of built) {
            entry.batches.opaque.dispose();
            entry.batches.blended.dispose();
        }
        throw error;
    }
    return built;
}
/** Exact native packed block index; never infer a slab/wedge cell by rounding a triangle centroid. */
export function inspectionSegmentTriangles(geometry, entityId, origin) {
    const encoded = geometry.getAttribute('ivert');
    const indices = geometry.getIndex();
    if (!encoded || !indices)
        throw new Error('Expected indexed StarMade encoded geometry');
    const sides = geometry.userData.starMadeFaceSourceSides;
    const result = [];
    for (let i = 0; i < indices.count; i += 3) {
        const vertex = indices.getX(i);
        const p = segmentBlockPosition(encoded.getX(vertex) & 32767);
        result.push({ ref: { entityId, position: [origin[0] + p.x - 16, origin[1] + p.y - 16, origin[2] + p.z - 16] }, face: sides[Math.floor(vertex / 4)] });
    }
    return result;
}
//# sourceMappingURL=segmentAdapter.js.map