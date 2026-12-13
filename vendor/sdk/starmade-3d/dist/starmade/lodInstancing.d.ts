import { type Object3D } from "three";
import { type BlockDefinition } from "./blockConfig.js";
import { type StarMadeSegmentSceneEntity } from "./blockLightScene.js";
import { type StarMadeSurfaceLightSampler, type StarMadeBlockLightVolume, type StarMadeLightOcclusionTriangle } from "./blockLighting.js";
import { type StarMadeLodModelDefinition, type StarMadeLodModelReference } from "./lodModels.js";
import type { SegmentDataLike } from "./segmentData.js";
import { type StarMadeSceneSunOptions } from "../shaders/cubeShaderMaterial.js";
export interface StarMadeLodBlockInstance {
    /** Unique key identifying this instance (e.g. "entityName:segX,segY,segZ:blockIndex"). */
    readonly key: string;
    /** Block definition from BlockConfig. */
    readonly blockDefinition: BlockDefinition;
    /** LOD model reference resolved from the block definition. */
    readonly modelReference: StarMadeLodModelReference;
    /** Block raw data (orientation, active flag, etc.). */
    readonly block: {
        readonly orientation: number;
        readonly active?: boolean;
    };
    /** World-space position of the block center [x,y,z]. */
    readonly worldPosition: readonly [number, number, number];
    /** Scene-space position for the Three.js object [x,y,z]. */
    readonly position: readonly [number, number, number];
    /** Entity name this block belongs to. */
    readonly entityName: string;
    /** Block ID. */
    readonly blockId: number;
}
export interface StarMadeLodInstanceOptions {
    /** Block-light volume to sample from. */
    readonly volume: StarMadeBlockLightVolume;
    /**
     * Shift to convert world-space position to volume grid coordinates.
     * volumeGridPos = worldPos + volumeShift.
     */
    readonly volumeShift: readonly [number, number, number];
    /** Sun occlusion floor (0..1). Default 0 (no artificial skylight floor). */
    readonly sunOcclusionFloor?: number;
    /** Scene sun for material lighting. */
    readonly sun?: StarMadeSceneSunOptions;
    /** Direct local light evaluated at each rendered vertex. Reuse the sampler for all models in the volume. */
    readonly surfaceLight?: StarMadeSurfaceLightSampler;
}
export interface StarMadeLodPrototypeLoadResult {
    readonly prototypes: ReadonlyMap<string, Object3D>;
    readonly missing: readonly string[];
}
/** Cache oriented model geometry for use as a voxel light occluder. */
export declare function createStarMadeLodOcclusionResolver(prototypes: ReadonlyMap<string, Object3D>): (entry: StarMadeLodBlockInstance) => readonly StarMadeLightOcclusionTriangle[] | undefined;
export interface StarMadeLodInstanceStats {
    readonly instanceCount: number;
    readonly meshCount: number;
    readonly vertexCount: number;
    readonly triangleCount: number;
    readonly texturedMaterials: number;
    readonly fallbackMaterials: number;
    readonly emissiveMaterials: number;
    readonly normalMappedMaterials: number;
    readonly spriteStyleInstances: number;
}
export interface StarMadeLodBlockInstanceCollectionOptions {
    readonly entities: readonly StarMadeSegmentSceneEntity[];
    readonly blockDefinitions: ReadonlyMap<number, BlockDefinition>;
    readonly registry: ReadonlyMap<string, StarMadeLodModelDefinition>;
    readonly modelBaseUrl: string;
}
export declare function collectStarMadeLodBlockInstances(options: StarMadeLodBlockInstanceCollectionOptions): readonly StarMadeLodBlockInstance[];
export declare function starMadeSegmentBlockInstanceKey(entityName: string, segment: SegmentDataLike, index: number): string;
export declare function isStarMadeLodBlockDefinition(blockDefinition: BlockDefinition | undefined): blockDefinition is BlockDefinition;
export declare function resolveStarMadeBlockLodModelReference(blockDefinition: BlockDefinition, registry: ReadonlyMap<string, StarMadeLodModelDefinition>, modelBaseUrl: string, active: boolean): StarMadeLodModelReference | null;
export declare function starMadeBlockLodModelName(blockDefinition: BlockDefinition, active: boolean): string;
/**
 * Loads and prepares LOD prototype Object3Ds for a set of block instances.
 * Deduplicates asset requests. Pass the same pending map for a streamed scene.
 * Returns the map of prototypes and any model names that failed to load.
 */
export declare function loadStarMadeLodPrototypes(entries: readonly StarMadeLodBlockInstance[], pending?: Map<string, Promise<Object3D<import("three").Object3DEventMap>>>): Promise<StarMadeLodPrototypeLoadResult>;
/**
 * Creates a positioned, lit LOD instance from a loaded prototype.
 * Clones the prototype, converts Ogre materials to StarMade LOD shader materials,
 * applies block-light and sun, positions and orients the result.
 */
export declare function createStarMadeLodInstance(prototype: Object3D, entry: StarMadeLodBlockInstance, options: StarMadeLodInstanceOptions): Object3D;
/**
 * Instantiates all LOD blocks into the provided parent Object3Ds.
 * Skips entries whose prototype is not in the map.
 * Returns aggregate stats.
 */
export declare function addStarMadeLodInstances(entries: readonly StarMadeLodBlockInstance[], prototypes: ReadonlyMap<string, Object3D>, options: StarMadeLodInstanceOptions, getParent: (entry: StarMadeLodBlockInstance) => Object3D): StarMadeLodInstanceStats;
//# sourceMappingURL=lodInstancing.d.ts.map