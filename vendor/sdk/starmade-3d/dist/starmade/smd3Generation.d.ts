import { type SegmentBlockDataLike } from "./segmentData.js";
export interface StarMadeGeneratedSmd3File {
    readonly headerVersion: number;
    readonly usedSlots: number;
    /** Generated data is complete; never pretend recovered decoder data is complete. */
    readonly complete: true;
    readonly segments: StarMadeGeneratedSegmentData[];
}
export interface StarMadeGeneratedSegmentData {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly lastChanged: bigint;
    readonly version: number;
    readonly blocks: SegmentBlockDataLike[];
    readonly blockCount: number;
}
export interface StarMadeSmd3BlockInput {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly type: number;
    readonly hp?: number;
    readonly orientation?: number;
    readonly active?: boolean;
    readonly extra?: number;
}
export interface StarMadeSmd3GenerationOptions {
    readonly headerVersion?: number;
    readonly segmentVersion?: number;
    readonly lastChanged?: bigint | number;
    readonly includeEmptySegments?: boolean;
}
/**
 * Builds one region in the Decoder's structural data model, without serializing it.
 * The pinned Decoder writer accepts source versions 6/7 and emits version 7;
 * choosing legacy metadata here does not implement a legacy binary writer.
 */
export declare function createStarMadeSmd3FileFromBlocks(blocks: readonly StarMadeSmd3BlockInput[], options?: StarMadeSmd3GenerationOptions): StarMadeGeneratedSmd3File;
/**
 * Creates one independently writable file per 512-block region. StarMade's
 * region zero spans block coordinates [-256, 255], not [0, 511]. Map keys are
 * region coordinates "x,y,z"; they are NOT segment origins or storage cells.
 */
export declare function createStarMadeSmd3RegionsFromBlocks(blocks: readonly StarMadeSmd3BlockInput[], options?: StarMadeSmd3GenerationOptions): ReadonlyMap<string, StarMadeGeneratedSmd3File>;
/** Region addressing from SegmentData4Byte/Smd3Writer, using signed int32 blocks. */
export declare function starMadeSmd3RegionKey(x: number, y: number, z: number): string;
export declare function createStarMadeSmd3Segment(x: number, y: number, z: number, options?: Pick<StarMadeSmd3GenerationOptions, "segmentVersion" | "lastChanged"> & {
    readonly version?: number;
}): StarMadeGeneratedSegmentData;
export declare function setStarMadeSmd3SegmentBlock(segment: StarMadeGeneratedSegmentData, input: StarMadeSmd3BlockInput): void;
export declare function createStarMadeSmd3Block(input: Omit<StarMadeSmd3BlockInput, "x" | "y" | "z">): SegmentBlockDataLike;
export declare function createEmptyStarMadeSmd3Blocks(): SegmentBlockDataLike[];
export declare function blockToSegmentOrigin(x: number, y: number, z: number): {
    readonly x: number;
    readonly y: number;
    readonly z: number;
};
//# sourceMappingURL=smd3Generation.d.ts.map