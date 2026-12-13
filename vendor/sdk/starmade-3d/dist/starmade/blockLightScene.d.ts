import type { BlockDefinition } from "./blockConfig.js";
import { type StarMadeBlockLightVolume, type StarMadeLightOcclusionTriangle, type StarMadeGridPoint3 } from "./blockLighting.js";
import { type SegmentBlockDataLike, type SegmentDataLike } from "./segmentData.js";
export interface StarMadeSegmentSceneEntity {
    readonly name?: string;
    readonly offset?: readonly [number, number, number];
    readonly segments: readonly SegmentDataLike[];
}
export interface StarMadeSegmentBlockLightSceneOptions {
    readonly entities: readonly StarMadeSegmentSceneEntity[];
    readonly blockDefinitions: ReadonlyMap<number, BlockDefinition>;
    readonly rayCount?: number;
    readonly rayLength?: number;
    /** Opaque model geometry for an occupied block, oriented in grid axes. */
    readonly modelOcclusion?: (block: StarMadeSegmentSceneOccupiedBlock) => readonly StarMadeLightOcclusionTriangle[] | undefined;
}
export interface StarMadeSegmentBlockLightScene {
    readonly volume: StarMadeBlockLightVolume;
    readonly shift: readonly [number, number, number];
    readonly size: readonly [number, number, number];
    readonly bounds: StarMadeSegmentSceneBounds;
    readonly occupied: readonly StarMadeSegmentSceneOccupiedBlock[];
    readonly occupiedBlocks: number;
    readonly lightSourceBlocks: number;
    readonly activeLightSourceBlocks: number;
    readonly inactiveLightSourceBlocks: number;
    readonly lightSourceTypes: readonly string[];
}
export interface StarMadeSegmentSceneOccupiedBlock {
    readonly entityName: string;
    readonly entityOffset: readonly [number, number, number];
    readonly segment: SegmentDataLike;
    readonly blockIndex: number;
    readonly block: SegmentBlockDataLike;
    readonly blockDefinition: BlockDefinition;
    readonly worldPosition: readonly [number, number, number];
    readonly gridPosition: readonly [number, number, number];
}
export interface StarMadeSegmentSceneBounds {
    readonly min: readonly [number, number, number];
    readonly max: readonly [number, number, number];
}
export declare function createStarMadeSegmentBlockLightScene(options: StarMadeSegmentBlockLightSceneOptions): StarMadeSegmentBlockLightScene;
export declare function collectStarMadeSegmentSceneOccupiedBlocks(entities: readonly StarMadeSegmentSceneEntity[], blockDefinitions: ReadonlyMap<number, BlockDefinition>): readonly Omit<StarMadeSegmentSceneOccupiedBlock, "gridPosition">[];
export declare function starMadeSegmentBlockWorldPosition(segment: SegmentDataLike, blockIndex: number, entityOffset?: readonly [number, number, number]): readonly [number, number, number];
export declare function computeStarMadeSegmentSceneBounds(occupied: readonly Pick<StarMadeSegmentSceneOccupiedBlock, "worldPosition">[]): StarMadeSegmentSceneBounds;
export declare function starMadeSegmentSceneBlockLightShift(bounds: StarMadeSegmentSceneBounds): readonly [number, number, number];
export declare function starMadeSegmentSceneBlockLightSize(bounds: StarMadeSegmentSceneBounds): readonly [number, number, number];
export declare function worldToStarMadeSegmentBlockLightGrid(position: readonly [number, number, number], shift: readonly [number, number, number]): StarMadeGridPoint3;
//# sourceMappingURL=blockLightScene.d.ts.map