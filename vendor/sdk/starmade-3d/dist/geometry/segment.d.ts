import type { BufferGeometry } from "three";
import type { StarMadeCubeAtlasLayout } from "../starmade/atlas.js";
import { type BlockDefinition } from "../starmade/blockConfig.js";
import { type SegmentBlockDataLike, type SegmentDataLike } from "../starmade/segmentData.js";
export type SegmentBlockDefinitionSource = readonly BlockDefinition[] | ReadonlyMap<number, BlockDefinition> | ((blockType: number) => BlockDefinition | undefined);
export type SegmentNeighborSource = readonly SegmentDataLike[] | ReadonlyMap<string, SegmentDataLike> | ((x: number, y: number, z: number) => SegmentDataLike | undefined);
export interface SegmentBlockContext {
    readonly segment: SegmentDataLike;
    readonly block: SegmentBlockDataLike;
    readonly blockDefinition: BlockDefinition | undefined;
    readonly index: number;
    readonly x: number;
    readonly y: number;
    readonly z: number;
}
export interface SegmentFaceContext extends SegmentBlockContext {
    readonly side: number;
    readonly neighborBlock: SegmentBlockDataLike | undefined;
    readonly neighborBlockDefinition: BlockDefinition | undefined;
}
export interface StarMadeEncodedSegmentGeometryOptions {
    readonly segment: SegmentDataLike;
    readonly blockDefinitions?: SegmentBlockDefinitionSource;
    readonly neighborSegments?: SegmentNeighborSource;
    readonly starMadeAtlasLayout?: StarMadeCubeAtlasLayout;
    readonly pass?: StarMadeSegmentGeometryPass;
    readonly light?: readonly [number, number, number] | ((context: SegmentBlockContext) => readonly [number, number, number]);
    readonly occlusion?: number | ((context: SegmentBlockContext) => number);
    readonly overlay?: number | ((context: SegmentBlockContext) => number);
    readonly isBlockMeshed?: (context: SegmentBlockContext) => boolean;
    readonly isFaceVisible?: (context: SegmentFaceContext) => boolean;
}
export type StarMadeSegmentGeometryPass = "all" | "opaque" | "blended";
export interface StarMadeEncodedSegmentGeometryBatches {
    readonly opaque: BufferGeometry;
    readonly blended: BufferGeometry;
    readonly opaqueBlockCount: number;
    readonly blendedBlockCount: number;
    readonly totalMeshedBlockCount: number;
    /** Fully-culled blocks (all faces hidden by neighbors). P6 diagnostic. */
    readonly culledBlockCount: number;
    /** LOD-model blocks excluded from cube geometry (lodShapeStyle != 1). P6 diagnostic. */
    readonly lodHiddenBlockCount: number;
}
export declare function createStarMadeEncodedSegmentGeometry(options: StarMadeEncodedSegmentGeometryOptions): BufferGeometry;
export declare function createStarMadeEncodedSegmentGeometryBatches(options: Omit<StarMadeEncodedSegmentGeometryOptions, "pass">): StarMadeEncodedSegmentGeometryBatches;
export declare function starMadeSegmentGeometryPassForBlock(blockDefinition: BlockDefinition | undefined, block: SegmentBlockDataLike | undefined): Exclude<StarMadeSegmentGeometryPass, "all">;
export declare function isStarMadeSegmentBlockBlended(blockDefinition: BlockDefinition | undefined, block: SegmentBlockDataLike | undefined): boolean;
//# sourceMappingURL=segment.d.ts.map