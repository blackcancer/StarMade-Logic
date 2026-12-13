import { type NativeBake } from './nativeBake.js';
import type { StarMadeCubeTexturePack } from '../textures/cubeAtlas.js';
import { type PerspectiveCamera, type OrthographicCamera, type WebGLRenderer, Group, Vector3, type Intersection, type Object3D, type ShaderMaterial, type Texture } from 'three';
import { type StarMadeLodBlockInstance } from '../starmade/lodInstancing.js';
import { type SegmentDataLike } from '../starmade/segmentData.js';
import { type StarMadeSceneSunOptions } from '../shaders/cubeShaderMaterial.js';
import type { StarMadeCubeAtlasLayout } from '../starmade/atlas.js';
import type { BlockDefinition } from '../starmade/blockConfig.js';
import type { ViewerLoad } from './StarMadeViewer.js';
export interface NativeBlueprintOptions {
    entities: readonly {
        name: string;
        offset: readonly [number, number, number];
        segments: readonly SegmentDataLike[];
    }[];
    blockDefinitions: ReadonlyMap<number, BlockDefinition>;
    lodBlocks: readonly StarMadeLodBlockInstance[];
    prototypes: ReadonlyMap<string, Object3D>;
    layout: StarMadeCubeAtlasLayout;
    materials: readonly [ShaderMaterial, ShaderMaterial];
    sun: StarMadeSceneSunOptions & {
        occlusionFloor: number;
    };
}
/** Build the detailed mesh and local light maps. The host retains its input assets. */
export declare function buildNativeBlueprint(load: ViewerLoad, options: NativeBlueprintOptions, prepared?: NativeBake): {
    root: Group<import("three").Object3DEventMap>;
    lighting: import("../index.js").StarMadeSegmentBlockLightScene;
    inspectLighting: (position: import("../index.js").StarMadeVec3, normal: import("../index.js").StarMadeVec3, target: import("../index.js").StarMadeGridPoint3) => import("../index.js").StarMadeLightingReport;
    inspectHit: (hit: Intersection) => {
        direct: import("../index.js").StarMadeRgb;
        indirect: import("../index.js").StarMadeRgb;
        total: import("../index.js").StarMadeRgb;
        rays: Array<{
            kind: "direct" | "bounce";
            from: import("../index.js").StarMadeVec3;
            to: import("../index.js").StarMadeVec3;
            sourceCell: import("../index.js").StarMadeVec3;
            blocker?: import("../index.js").StarMadeVec3;
            contribution: import("../index.js").StarMadeRgb;
        }>;
        worldCenter: Vector3;
        cell: import("three").Vector3Tuple;
        point: import("three").Vector3Tuple;
        normal: import("three").Vector3Tuple;
        geometricNormal: import("three").Vector3Tuple;
        triangle: number | undefined;
        entity: string;
    } | undefined;
    renderedVertices: number;
    renderedIndices: number;
    opaqueSegmentMeshCount: number;
    transparentSegmentMeshCount: number;
    totalCulledBlocks: number;
    totalLodHiddenBlocks: number;
    shadowHasAnimatedAlpha: boolean;
    opaqueSegmentDrawBucketCounts: number[];
    transparentSegmentDrawBucketCounts: number[];
    segmentMeshCount: number;
    lodStats: import("../starmade/lodInstancing.js").StarMadeLodInstanceStats;
    lodShaderMaterials: ShaderMaterial[];
    entityRoots: Map<string, Group<import("three").Object3DEventMap>>;
    renderedLodBlockKeys: Set<string>;
    fineLightTextures: Set<Texture>;
    surfaceLight: ((position: import("../index.js").StarMadeVec3, normal: import("../index.js").StarMadeVec3, target: import("../index.js").StarMadeGridPoint3) => import("../index.js").StarMadeRgb) & {
        inspect: (position: import("../index.js").StarMadeVec3, normal: import("../index.js").StarMadeVec3, target: import("../index.js").StarMadeGridPoint3) => import("../index.js").StarMadeLightingReport;
    };
};
/** Prepare an owned pair for both progressive and detailed passes. */
export declare function createViewerMaterials(load: ViewerLoad, pack: StarMadeCubeTexturePack, sun: StarMadeSceneSunOptions): readonly [ShaderMaterial, ShaderMaterial];
/** Start a detailed scene with external shaders, textures and model prototypes already available. */
export declare function createNativeViewerScene(load: ViewerLoad, options: Omit<NativeBlueprintOptions, 'materials' | 'layout'> & {
    textures: StarMadeCubeTexturePack;
    camera: PerspectiveCamera | OrthographicCamera;
    renderer: WebGLRenderer;
}, prepared?: NativeBake): {
    shadows: import("../shaders/shadowPipeline.js").StarMadeDirectionalShadowPipeline;
    materials: readonly [ShaderMaterial, ShaderMaterial];
    update: (seconds: number) => void;
    root: Group<import("three").Object3DEventMap>;
    lighting: import("../index.js").StarMadeSegmentBlockLightScene;
    inspectLighting: (position: import("../index.js").StarMadeVec3, normal: import("../index.js").StarMadeVec3, target: import("../index.js").StarMadeGridPoint3) => import("../index.js").StarMadeLightingReport;
    inspectHit: (hit: Intersection) => {
        direct: import("../index.js").StarMadeRgb;
        indirect: import("../index.js").StarMadeRgb;
        total: import("../index.js").StarMadeRgb;
        rays: Array<{
            kind: "direct" | "bounce";
            from: import("../index.js").StarMadeVec3;
            to: import("../index.js").StarMadeVec3;
            sourceCell: import("../index.js").StarMadeVec3;
            blocker?: import("../index.js").StarMadeVec3;
            contribution: import("../index.js").StarMadeRgb;
        }>;
        worldCenter: Vector3;
        cell: import("three").Vector3Tuple;
        point: import("three").Vector3Tuple;
        normal: import("three").Vector3Tuple;
        geometricNormal: import("three").Vector3Tuple;
        triangle: number | undefined;
        entity: string;
    } | undefined;
    renderedVertices: number;
    renderedIndices: number;
    opaqueSegmentMeshCount: number;
    transparentSegmentMeshCount: number;
    totalCulledBlocks: number;
    totalLodHiddenBlocks: number;
    shadowHasAnimatedAlpha: boolean;
    opaqueSegmentDrawBucketCounts: number[];
    transparentSegmentDrawBucketCounts: number[];
    segmentMeshCount: number;
    lodStats: import("../starmade/lodInstancing.js").StarMadeLodInstanceStats;
    lodShaderMaterials: ShaderMaterial[];
    entityRoots: Map<string, Group<import("three").Object3DEventMap>>;
    renderedLodBlockKeys: Set<string>;
    fineLightTextures: Set<Texture>;
    surfaceLight: ((position: import("../index.js").StarMadeVec3, normal: import("../index.js").StarMadeVec3, target: import("../index.js").StarMadeGridPoint3) => import("../index.js").StarMadeRgb) & {
        inspect: (position: import("../index.js").StarMadeVec3, normal: import("../index.js").StarMadeVec3, target: import("../index.js").StarMadeGridPoint3) => import("../index.js").StarMadeLightingReport;
    };
};
//# sourceMappingURL=buildNativeBlueprint.d.ts.map