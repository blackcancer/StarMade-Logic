export declare const STARMADE_SEGMENT_DIM = 32;
export declare const STARMADE_SEGMENT_BLOCK_COUNT: number;
export interface SegmentBlockDataLike {
    readonly type: number;
    readonly hp: number;
    readonly orientation: number;
    /** Raw storage activation bit; block-specific interpretation belongs to rendering. */
    readonly active: boolean;
    /** Reserved v7 bits 26..31. Absent is equivalent to zero (Decoder 2.x). */
    readonly extra?: number;
}
export interface SegmentDataLike {
    /** StarMade stores segment origins in block coordinates, aligned to STARMADE_SEGMENT_DIM. */
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly blocks: readonly SegmentBlockDataLike[];
    readonly blockCount?: number;
}
export declare function segmentKey(x: number, y: number, z: number): string;
/** Fast row-major offset. Callers writing data must validate coordinates first. */
export declare function segmentBlockIndex(x: number, y: number, z: number, dim?: number): number;
/** Inverse of segmentBlockIndex for a valid local offset. */
export declare function segmentBlockPosition(index: number, dim?: number): {
    readonly x: number;
    readonly y: number;
    readonly z: number;
};
export declare function getSegmentBlock(segment: SegmentDataLike, x: number, y: number, z: number, dim?: number): SegmentBlockDataLike | undefined;
export declare function isSegmentBlockCoordinate(x: number, y: number, z: number, dim?: number): boolean;
export declare function isAirSegmentBlock(block: SegmentBlockDataLike | undefined): boolean;
//# sourceMappingURL=segmentData.d.ts.map