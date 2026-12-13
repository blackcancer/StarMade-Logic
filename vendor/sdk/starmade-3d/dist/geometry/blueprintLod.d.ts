import { type SegmentDataLike } from "../starmade/segmentData.js";
export interface StarMadeBlueprintLodMaterial {
    /** Linear RGB reflectance in [0, 1], typically the mean of a block's atlas tile. */
    readonly color: readonly [number, number, number];
    /** Linear RGB self-emission in [0, 1]; stored separately from surface reflectance. */
    readonly emission?: readonly [number, number, number];
    /** Only identical visual groups can merge. Defaults to the block type. */
    readonly group?: string;
}
export interface StarMadeBlueprintLodOptions {
    readonly segments: readonly SegmentDataLike[];
    /** Occluders only; do not include any of the owned segments here. */
    readonly neighborSegments?: readonly SegmentDataLike[];
    readonly cellSize?: 1 | 2 | 4;
    readonly palette?: (blockType: number) => StarMadeBlueprintLodMaterial | undefined;
}
export interface StarMadeBlueprintLod {
    readonly cellSize: 1 | 2 | 4;
    readonly positions: number[];
    readonly normals: number[];
    readonly colors: number[];
    readonly emissiveColors: number[];
    readonly indices: number[];
    readonly bounds: {
        readonly min: readonly [number, number, number];
        readonly max: readonly [number, number, number];
    } | null;
    readonly sourceBlockCount: number;
    readonly cellCount: number;
    readonly quadCount: number;
    readonly triangleCount: number;
    /** Conservative displacement bound from occupied unit cubes, not from native slabs/models. */
    readonly maxVoxelDisplacement: number;
}
/**
 * Opaque, texture-free preview: every occupied block (including native partial
 * shapes and glass) is a full cube. Coarse cells are occupied if any constituent
 * block exists; their dominant visual group supplies color. No local lights are
 * evaluated. Keep the original blueprint for exact display and picking.
 *
 * The implementation iterates sparse occupied surfaces, never a region-sized
 * dense bounding box. Output order is independent of segment iteration order.
 */
export declare function createStarMadeBlueprintLod(options: StarMadeBlueprintLodOptions): StarMadeBlueprintLod;
//# sourceMappingURL=blueprintLod.d.ts.map