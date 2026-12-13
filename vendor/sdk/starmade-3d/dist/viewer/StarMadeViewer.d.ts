import { Box3, Vector3, type Object3D, type OrthographicCamera, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import { type BakeOptions } from './bakeCache.js';
import { createNativeViewerScene } from './buildNativeBlueprint.js';
import { type StarMadeBlueprintLodSceneData } from './createBlueprintLodScene.js';
import type { InspectionResourceManager, AssetProgress } from '../inspection/resources.js';
import type { StarMadeVec3, StarMadeLightingReport } from '../starmade/blockLighting.js';
export interface ViewerLoad {
    readonly signal: AbortSignal;
    progress(phase: string, value: AssetProgress): void;
    acquire<T>(manager: InspectionResourceManager<T>, key: string): Promise<T>;
    defer(cleanup: () => void): void;
}
export interface ViewerBlueprint {
    root: Object3D;
    /** Called before the main render. */
    update?(seconds: number): void;
    afterRender?(): void;
    inspectLighting?(position: StarMadeVec3, normal: StarMadeVec3, cell: StarMadeVec3): StarMadeLightingReport;
}
type Camera = PerspectiveCamera | OrthographicCamera;
export interface StarMadeViewerOptions {
    scene: Scene;
    camera: Camera;
    renderer: WebGLRenderer;
    target: Vector3;
    /** Optional scheduler for hosts that own the frame clock. */
    clock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
    onProgress?(phase: string, value: AssetProgress): void;
}
/** One active blueprint. New loads supersede pending work and commit only on success. */
export declare class StarMadeViewer {
    private readonly options;
    private pending?;
    private active?;
    private frameId?;
    private lastTime?;
    private flight?;
    private history;
    private continuous;
    private disposed;
    private readonly clock;
    constructor(options: StarMadeViewerOptions);
    loadNative(options: Omit<Parameters<typeof createNativeViewerScene>[1], 'camera' | 'renderer'>, acceleration?: BakeOptions): Promise<{
        shadows: import("../index.js").StarMadeDirectionalShadowPipeline;
        materials: readonly [import("three").ShaderMaterial, import("three").ShaderMaterial];
        update: (seconds: number) => void;
        root: import("three").Group<import("three").Object3DEventMap>;
        lighting: import("../index.js").StarMadeSegmentBlockLightScene;
        inspectLighting: (position: StarMadeVec3, normal: StarMadeVec3, target: import("../starmade/blockLighting.js").StarMadeGridPoint3) => StarMadeLightingReport;
        inspectHit: (hit: import("three").Intersection) => {
            direct: import("../starmade/blockLighting.js").StarMadeRgb;
            indirect: import("../starmade/blockLighting.js").StarMadeRgb;
            total: import("../starmade/blockLighting.js").StarMadeRgb;
            rays: Array<{
                kind: "direct" | "bounce";
                from: StarMadeVec3;
                to: StarMadeVec3;
                sourceCell: StarMadeVec3;
                blocker?: StarMadeVec3;
                contribution: import("../starmade/blockLighting.js").StarMadeRgb;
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
        lodStats: import("../index.js").StarMadeLodInstanceStats;
        lodShaderMaterials: import("three").ShaderMaterial[];
        entityRoots: Map<string, import("three").Group<import("three").Object3DEventMap>>;
        renderedLodBlockKeys: Set<string>;
        fineLightTextures: Set<import("three").Texture>;
        surfaceLight: ((position: StarMadeVec3, normal: StarMadeVec3, target: import("../starmade/blockLighting.js").StarMadeGridPoint3) => import("../starmade/blockLighting.js").StarMadeRgb) & {
            inspect: (position: StarMadeVec3, normal: StarMadeVec3, target: import("../starmade/blockLighting.js").StarMadeGridPoint3) => StarMadeLightingReport;
        };
    }>;
    loadPreview(data: StarMadeBlueprintLodSceneData): Promise<{
        root: import("three").Group<import("three").Object3DEventMap>;
        update: () => void;
    }>;
    loadBlueprint<T extends ViewerBlueprint>(build: (load: ViewerLoad) => Promise<T>): Promise<T>;
    cancel(): void;
    inspectLighting(position: StarMadeVec3, normal: StarMadeVec3, cell: StarMadeVec3): StarMadeLightingReport | undefined;
    focus(ship: ViewerBlueprint): void;
    /** Smooth focus with bounded camera history. Use duration 0 for reduced motion. */
    focusBounds(bounds: Box3, duration?: number, direction?: Vector3): void;
    cancelFocus(): void;
    back(): boolean;
    /** Host state is JSON data such as selections, filters and cuts. */
    saveView(documentId: string, state: unknown): string;
    restoreView(serialized: string, documentId: string): unknown;
    setAnimated(enabled: boolean): void;
    readonly invalidate: () => void;
    dispose(): void;
}
export {};
//# sourceMappingURL=StarMadeViewer.d.ts.map