export const STARMADE_SEGMENT_DIM = 32;
export const STARMADE_SEGMENT_BLOCK_COUNT = STARMADE_SEGMENT_DIM * STARMADE_SEGMENT_DIM * STARMADE_SEGMENT_DIM;
export function segmentKey(x, y, z) {
    return `${x},${y},${z}`;
}
/** Fast row-major offset. Callers writing data must validate coordinates first. */
export function segmentBlockIndex(x, y, z, dim = STARMADE_SEGMENT_DIM) {
    return x + y * dim + z * dim * dim;
}
/** Inverse of segmentBlockIndex for a valid local offset. */
export function segmentBlockPosition(index, dim = STARMADE_SEGMENT_DIM) {
    const z = Math.floor(index / (dim * dim));
    const y = Math.floor((index % (dim * dim)) / dim);
    const x = index % dim;
    return { x, y, z };
}
export function getSegmentBlock(segment, x, y, z, dim = STARMADE_SEGMENT_DIM) {
    if (!isSegmentBlockCoordinate(x, y, z, dim)) {
        return undefined;
    }
    return segment.blocks[segmentBlockIndex(x, y, z, dim)];
}
export function isSegmentBlockCoordinate(x, y, z, dim = STARMADE_SEGMENT_DIM) {
    return Number.isInteger(dim) && dim > 0 &&
        Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(z) &&
        x >= 0 && x < dim && y >= 0 && y < dim && z >= 0 && z < dim;
}
export function isAirSegmentBlock(block) {
    return block === undefined || block.type === 0;
}
//# sourceMappingURL=segmentData.js.map