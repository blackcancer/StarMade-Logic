import { type StarMadeEncodedCubeShapeFace } from "../geometry/starmadeEncodedCube.js";
import type { BlockDefinition } from "./blockConfig.js";
export declare const STARMADE_OCCLUSION_COLOR_PERM = 31;
export declare const STARMADE_OCCLUSION_LIGHT_SCALE = 1.28;
export declare const STARMADE_OCCLUSION_RAY_LENGTH = 22;
export declare const STARMADE_OCCLUSION_DEFAULT_RAY_COUNT = 128;
export type StarMadeRgb = readonly [number, number, number];
export type StarMadeRgba = readonly [number, number, number, number];
export type StarMadeVec3 = readonly [number, number, number];
export type StarMadeGridPoint = readonly [number, number];
export type StarMadeGridPoint3 = readonly [number, number, number];
export interface StarMadeBlockLightSource {
    readonly grid: StarMadeGridPoint;
    readonly position?: StarMadeGridPoint3;
    readonly color: StarMadeRgba;
    readonly active?: boolean;
    readonly passable?: boolean;
    readonly rayPassable?: boolean;
    readonly lightCell?: boolean;
    readonly lightPassOnBlockItself?: boolean;
    readonly innerLightSides?: readonly number[];
    readonly innerLightPassThroughSides?: readonly number[];
    readonly innerLightBlockedSides?: readonly number[];
    readonly visibleSides?: readonly number[];
    readonly visibilityBlockerSides?: readonly number[];
}
export interface StarMadeBlockLightBlocker {
    readonly grid: StarMadeGridPoint;
    readonly position?: StarMadeGridPoint3;
    readonly active?: boolean;
    readonly passable?: boolean;
    readonly rayPassable?: boolean;
    readonly lightCell?: boolean;
    readonly lightPassOnBlockItself?: boolean;
    readonly innerLightSides?: readonly number[];
    readonly innerLightPassThroughSides?: readonly number[];
    readonly innerLightBlockedSides?: readonly number[];
    readonly visibleSides?: readonly number[];
    readonly visibilityBlockerSides?: readonly number[];
    readonly occlusionTriangles?: readonly StarMadeLightOcclusionTriangle[];
}
export interface StarMadeBlockLightSurfaceOptions {
    readonly size: number;
    readonly sources: readonly StarMadeBlockLightSource[];
    readonly blockers?: readonly StarMadeBlockLightBlocker[];
    readonly rayCount?: number;
    readonly rayLength?: number;
}
export interface StarMadeBlockLightSolid {
    readonly position: StarMadeGridPoint3;
    readonly active?: boolean;
    readonly passable?: boolean;
    readonly rayPassable?: boolean;
    readonly lightCell?: boolean;
    readonly lightPassOnBlockItself?: boolean;
    readonly innerLightSides?: readonly number[];
    readonly innerLightPassThroughSides?: readonly number[];
    readonly innerLightBlockedSides?: readonly number[];
    readonly visibleSides?: readonly number[];
    readonly visibilityBlockerSides?: readonly number[];
    readonly shapeFaces?: readonly StarMadeBlockLightShapeFace[];
    /** Opaque cell-local triangles in [-0.5, 0.5], centered at [0, 0, 0]. An empty list transmits light. */
    readonly occlusionTriangles?: readonly StarMadeLightOcclusionTriangle[];
}
export type StarMadeBlockLightShapeFace = StarMadeEncodedCubeShapeFace;
export type StarMadeLightOcclusionTriangle = readonly [StarMadeVec3, StarMadeVec3, StarMadeVec3];
export interface StarMadeSurfaceLightOptions {
    /** Diffuse reflectance for one local bounce from opaque block faces. Default 0. */
    readonly bounceAlbedo?: number;
    /** Source-local emission points. Use a single center for point lights. */
    readonly emissionPoints?: (source: StarMadeBlockLightSource) => readonly StarMadeVec3[];
}
export type StarMadeSurfaceLightSampler = (position: StarMadeVec3, normal: StarMadeVec3, cell: StarMadeGridPoint3) => StarMadeRgb;
export interface StarMadeLightingReport {
    direct: StarMadeRgb;
    indirect: StarMadeRgb;
    total: StarMadeRgb;
    rays: Array<{
        kind: 'direct' | 'bounce';
        from: StarMadeVec3;
        to: StarMadeVec3;
        sourceCell: StarMadeVec3;
        blocker?: StarMadeVec3;
        contribution: StarMadeRgb;
    }>;
}
/** Local lighting on an actual surface. Coordinates use the volume grid's block units. */
export declare function createStarMadeSurfaceLightSampler(volume: StarMadeBlockLightVolume, options?: StarMadeSurfaceLightOptions): ((position: StarMadeVec3, normal: StarMadeVec3, target: StarMadeGridPoint3) => StarMadeRgb) & {
    inspect: (position: StarMadeVec3, normal: StarMadeVec3, target: StarMadeGridPoint3) => StarMadeLightingReport;
};
export interface StarMadeBlockLightVolumeOptions {
    readonly size: StarMadeGridPoint3;
    readonly sources: readonly StarMadeBlockLightSource[];
    readonly solids?: readonly StarMadeBlockLightSolid[];
    readonly blockers?: readonly StarMadeBlockLightBlocker[];
    readonly rayCount?: number;
    readonly rayLength?: number;
}
export type StarMadeBlockLightBlockTraits = Pick<StarMadeBlockLightSolid, "lightCell" | "rayPassable" | "lightPassOnBlockItself" | "innerLightSides" | "innerLightPassThroughSides" | "innerLightBlockedSides" | "visibleSides" | "visibilityBlockerSides">;
export declare function starMadeBlockLightTraitsFromBlock(block: Pick<BlockDefinition, "blockStyle" | "transparent" | "lightSource" | "lodShape" | "lodShapeStyle"> & Partial<Pick<BlockDefinition, "slab" | "sideTexturesPointToOrientation" | "individualSides">> & {
    readonly lodCollisionPhysical?: boolean;
}, options?: {
    readonly orientation?: number;
}): StarMadeBlockLightBlockTraits;
export declare function createStarMadeBlockLightSourceFromBlock(block: Pick<BlockDefinition, "blockStyle" | "transparent" | "lightSource" | "lightSourceColor" | "lodShape" | "lodShapeStyle"> & Partial<Pick<BlockDefinition, "slab" | "sideTexturesPointToOrientation" | "individualSides">>, options: {
    readonly grid: StarMadeGridPoint;
    readonly position?: StarMadeGridPoint3;
    readonly active?: boolean;
    readonly orientation?: number;
    readonly overrides?: Partial<StarMadeBlockLightSource>;
}): StarMadeBlockLightSource;
export declare function createStarMadeBlockLightSolidFromBlock(block: Pick<BlockDefinition, "blockStyle" | "transparent" | "lightSource" | "lodShape" | "lodShapeStyle"> & Partial<Pick<BlockDefinition, "slab" | "sideTexturesPointToOrientation" | "individualSides">>, options: {
    readonly position: StarMadeGridPoint3;
    readonly active?: boolean;
    readonly orientation?: number;
    readonly overrides?: Partial<StarMadeBlockLightSolid>;
}): StarMadeBlockLightSolid;
export declare function createStarMadeBlockLightBlockerFromBlock(block: Pick<BlockDefinition, "blockStyle" | "transparent" | "lightSource" | "lodShape" | "lodShapeStyle"> & Partial<Pick<BlockDefinition, "slab" | "sideTexturesPointToOrientation" | "individualSides">>, options: {
    readonly grid: StarMadeGridPoint;
    readonly position?: StarMadeGridPoint3;
    readonly active?: boolean;
    readonly orientation?: number;
    readonly overrides?: Partial<StarMadeBlockLightBlocker>;
}): StarMadeBlockLightBlocker;
export declare function starMadeVisibleSidesForBlock(block: Pick<BlockDefinition, "blockStyle" | "lodShape">, orientation?: number): readonly number[] | undefined;
export declare function starMadeSlabVisibilityBlockerSide(orientation: number): number;
export interface StarMadeOcclusionRay {
    readonly points: readonly number[];
    readonly depths: readonly number[];
    readonly sideWeights: readonly number[];
}
export interface StarMadeOcclusionSample {
    readonly rays: readonly StarMadeOcclusionRay[];
    readonly sideWeightSums: readonly number[];
    readonly sideWeightInv: readonly number[];
}
export interface StarMadeBlockLightSurfaceCell {
    readonly grid: StarMadeGridPoint;
    readonly airPosition: StarMadeGridPoint3;
    readonly gather: StarMadeRgb;
    readonly occlusion: readonly number[];
    readonly topFaceLight: StarMadeRgb;
}
export interface StarMadeBlockLightVolumeCell {
    readonly directionalColors?: readonly StarMadeRgb[];
    readonly position: StarMadeGridPoint3;
    readonly gather: StarMadeRgb;
    readonly lightDirection: StarMadeVec3;
    readonly occlusion: readonly number[];
    readonly sideLights: readonly StarMadeRgba[];
    readonly sideLightDirections: readonly StarMadeVec3[];
}
export interface StarMadeBlockLightSurface {
    readonly size: number;
    readonly rayCount: number;
    readonly rayLength: number;
    readonly colorPerm: number;
    readonly lightScale: number;
    readonly volume: StarMadeBlockLightVolume;
    readonly cells: readonly StarMadeBlockLightSurfaceCell[];
}
export interface StarMadeBlockLightVolume {
    readonly size: StarMadeGridPoint3;
    readonly rayCount: number;
    readonly rayLength: number;
    readonly colorPerm: number;
    readonly lightScale: number;
    readonly sources: readonly StarMadeBlockLightSource[];
    readonly solids: readonly StarMadeBlockLightSolid[];
    readonly cells: readonly StarMadeBlockLightVolumeCell[];
}
export interface StarMadeLodBlockLight {
    readonly primarySide: number;
    readonly oppositePrimarySide: number;
    readonly sideData: readonly (StarMadeRgba | null)[];
    readonly lightDiffuse: readonly StarMadeRgba[];
    readonly lightVec: readonly StarMadeVec3[];
    /** Local RGB from the six neighboring hemispheres. Side indices match sideData. */
    readonly axisLight?: readonly StarMadeRgb[];
}
export declare function createStarMadeOcclusionSample(options?: {
    readonly rayCount?: number;
    readonly rayLength?: number;
}): StarMadeOcclusionSample;
export declare function computeStarMadeBlockLightSurface(options: StarMadeBlockLightSurfaceOptions): StarMadeBlockLightSurface;
export declare function computeStarMadeBlockLightVolume(options: StarMadeBlockLightVolumeOptions): StarMadeBlockLightVolume;
export declare function getStarMadeBlockLightVolumeCell(volume: StarMadeBlockLightVolume, position: StarMadeGridPoint3): StarMadeBlockLightVolumeCell | undefined;
export declare function getStarMadeBlockLightFaceLight(volume: StarMadeBlockLightVolume, position: StarMadeGridPoint3, faceSide: number): StarMadeRgba | null;
export declare function getStarMadeBlockLightFaceLightDirection(volume: StarMadeBlockLightVolume, position: StarMadeGridPoint3, faceSide: number): StarMadeVec3 | null;
export declare function getStarMadeBlockLightFaceVertexLights(volume: StarMadeBlockLightVolume, position: StarMadeGridPoint3, faceSide: number): readonly (StarMadeRgba | null)[];
export declare function getStarMadeBlockLightVertexLight(volume: StarMadeBlockLightVolume, vertex: StarMadeGridPoint3): StarMadeRgba | null;
export declare function getStarMadeBlockLightFaceVertexLight(volume: StarMadeBlockLightVolume, vertex: StarMadeGridPoint3, faceSide: number): StarMadeRgba | null;
export declare function getStarMadeBlockLightShapeFaceVertexLight(volume: StarMadeBlockLightVolume, position: StarMadeGridPoint3, vertex: StarMadeGridPoint3, face: number | StarMadeBlockLightShapeFace): StarMadeRgba | null;
export declare function createStarMadeLodSideDataFromVolume(volume: StarMadeBlockLightVolume, position: StarMadeGridPoint3): readonly (StarMadeRgba | null)[];
export declare function getStarMadeBlockLightSurfaceCell(surface: StarMadeBlockLightSurface, gridX: number, gridZ: number): StarMadeBlockLightSurfaceCell | undefined;
export declare function getStarMadeBlockLightSurfaceVertexLight(surface: StarMadeBlockLightSurface, gridX: number, gridZ: number, localX: number, localZ: number): StarMadeRgb;
export declare function getStarMadeBlockLightSurfaceTopAverageLight(surface: StarMadeBlockLightSurface, gridX: number, gridZ: number): StarMadeRgb;
export declare function computeStarMadeLodBlockLight(options: {
    readonly surface: StarMadeBlockLightSurface;
    readonly grid: StarMadeGridPoint;
    readonly orientation?: number;
    readonly blockId?: number;
    readonly primarySide?: number;
}): StarMadeLodBlockLight;
export declare function computeStarMadeLodBlockLightFromVolume(options: {
    readonly volume: StarMadeBlockLightVolume;
    readonly position: StarMadeGridPoint3;
    readonly orientation?: number;
    readonly blockId?: number;
    readonly primarySide?: number;
}): StarMadeLodBlockLight;
export declare function starMadeLodPrimarySideForBlock(orientation: number, blockId?: number): number;
export declare function starMadeOriencubePrimarySideForOrientation(orientation: number): number;
export declare function starMadeMushroomLodPrimarySideForOrientation(orientation: number): number;
export declare function computeStarMadeLodBlockLightFromSideData(sideData: readonly (StarMadeRgba | null)[], primarySide?: number): StarMadeLodBlockLight;
export declare function normalizeFinalLightChannel(value: number): number;
/**
 * Applies a sun occlusion floor to the first lightDiffuse slot of a LOD block-light result.
 * Mirrors StarMade-Open's minimum sun contribution on the primary side.
 * @param lighting result from computeStarMadeLodBlockLightFromSideData
 * @param floor minimum value for lightDiffuse[0].w (default 0.72)
 */
export declare function withStarMadeLodSunOcclusionFloor(lighting: StarMadeLodBlockLight, floor?: number): StarMadeLodBlockLight;
/**
 * Scales the rgb channels of each lightDiffuse entry (not .w) by a boost factor, clamped to 1.
 * Used to compensate for block-light falloff in the volume.
 */
export declare function withStarMadeLodBlockLightBoost(lighting: StarMadeLodBlockLight, boost: number): StarMadeLodBlockLight;
//# sourceMappingURL=blockLighting.d.ts.map