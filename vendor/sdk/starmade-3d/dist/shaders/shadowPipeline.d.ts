import { Box3, OrthographicCamera, PerspectiveCamera, ShaderMaterial, type Object3D, type Texture, Vector3, WebGLArrayRenderTarget, WebGLRenderTarget, type WebGLRenderer } from "three";
import { type StarMadeShadowParams } from "./cubeShaderMaterial.js";
export interface StarMadeDirectionalShadowOptions {
    /** World-space direction the light comes from (normalized). Defaults to StarMade sun (450,900,0). */
    readonly lightDirection?: Vector3;
    /** Shadow map size in pixels. Default 1024. */
    readonly mapSize?: number;
    /** Store only the sampled 32-bit red depth channel instead of RGBA32F. */
    readonly singleChannelDepth?: boolean;
    /** Shadow strength (0..1). Default 0.35. */
    readonly strength?: number;
    /** Residual normalized-depth bias. Default 0.00001; receiver-plane correction handles slopes. */
    readonly bias?: number;
    /** Bounds of the scene to cover with the shadow frustum. */
    readonly sceneBounds: Box3;
    /** Extra padding added to the frustum radius. Default 4. */
    readonly frustumPadding?: number;
    /** Cube texture layers needed for alpha-discard casters (layers 0,1,2,3,7). */
    readonly cubeTextureLayers?: ReadonlyMap<number, Texture>;
    /**
     * Number of shadow map splits (PSSM). Default 1. Max 3.
     * With splitCount > 1 the pipeline uses a WebGLArrayRenderTarget so the
     * fragment shader can select the correct split via shadowCoef().
     * Split far distances are calculated from the scene depth range and
     * a logarithmic / uniform lambda blend (splitLambda, default 0.5).
     */
    readonly splitCount?: number;
    /** PSSM lambda blending uniform vs logarithmic split scheme. Default 0.5. */
    readonly splitLambda?: number;
    /**
     * Main receiver camera, whose projection defines gl_FragCoord.z for PSSM.
     * The projection is read each render; call updateProjectionMatrix() after edits.
     * Without a camera, a perspective projection with the split near/far planes is used.
     */
    readonly viewCamera?: PerspectiveCamera | OrthographicCamera;
    /** Fixed split range; defaults to viewCamera's initial near/far, otherwise 0.1 / 600. */
    readonly cameraNearForSplits?: number;
    readonly cameraFarForSplits?: number;
}
export interface StarMadeDirectionalShadowPipeline {
    /**
     * Render before the main pass. An optional caller-owned revision reuses the map
     * until a caster transform, visibility, geometry, material, alpha frame, light
     * camera or renderer context changes. Omit it for unconditional rendering.
     */
    render(renderer: WebGLRenderer, revision?: number): void;
    /** Compile the depth programs for this target without drawing any casters. */
    prepare(renderer: WebGLRenderer): Promise<void>;
    /** Apply shadow uniforms to a cube ShaderMaterial. */
    applyToCubeMaterial(material: ShaderMaterial): void;
    /** Apply shadow uniforms to all LOD ShaderMaterials in a scene graph. */
    applyToLodObject3D(root: Object3D): number;
    /** The StarMadeShadowParams ready for manual applyStarMadeShadowParams*() calls. */
    readonly shadowParams: StarMadeShadowParams;
    /** Shadow map render target (read-only access for diagnostics). */
    readonly renderTarget: WebGLRenderTarget;
    /** The underlying array render target when splitCount > 1 (null for single-split). */
    readonly arrayRenderTarget: WebGLArrayRenderTarget | null;
    /** Shadow camera (read-only access for diagnostics). */
    readonly camera: OrthographicCamera;
    /** Diagnostics. */
    readonly mapSize: number;
    readonly strength: number;
    readonly bias: number;
    readonly casterMeshCount: number;
    readonly casterTriangleCount: number;
}
/**
 * Creates a single-source directional shadow pipeline aligned with StarMade-Open's
 * shadow rendering path (one orthographic depth pass, scalar shadowCoef() in shader).
 *
 * Usage:
 * ```ts
 * const shadow = createStarMadeDirectionalShadowPipeline({ sceneBounds, lightDirection: sunDir });
 * bindStarMadeDirectionalShadowRoot(shadow, segmentRoot);
 * shadow.applyToCubeMaterial(cubeMaterial);
 * shadow.applyToLodObject3D(segmentRoot);
 * // in render loop:
 * shadow.render(renderer);
 * renderer.render(scene, camera);
 * ```
 */
export declare function createStarMadeDirectionalShadowPipeline(options: StarMadeDirectionalShadowOptions): StarMadeDirectionalShadowPipeline;
/**
 * Binds a world root Object3D to a directional shadow pipeline for rendering.
 * Must be called before the first pipeline.render() call.
 * Re-binding a different root triggers a caster scene rebuild.
 */
export declare function bindStarMadeDirectionalShadowRoot(pipeline: StarMadeDirectionalShadowPipeline, root: Object3D): void;
/**
 * Binds all caster roots without reparenting scene objects. Unlike repeated
 * single-root binding, this retains every group in the directional pass.
 * Rebind after changing child topology/materials; all descendant transforms are live.
 */
export declare function bindStarMadeDirectionalShadowRoots(pipeline: StarMadeDirectionalShadowPipeline, roots: readonly Object3D[]): void;
export interface StarMadePointLightShadowSource {
    /** Unique key for this source (e.g. "white", "red", "blue"). */
    readonly key: string;
    /** World-space position of the light source. */
    readonly position: Vector3;
    /** Normalized RGB color of the light source (0..1). */
    readonly color: Vector3;
}
export interface StarMadePointLightShadowOptions {
    /** Light sources to cast from (max 3 used by the shader). */
    readonly sources: readonly StarMadePointLightShadowSource[];
    /** World-space center of the shadow receiver area. */
    readonly receiverCenter: Vector3;
    /** Half-width of the orthographic shadow frustum. Default 13. */
    readonly frustumHalfSize?: number;
    /** Near/far plane distances. Default 0.1 / 60. */
    readonly cameraNear?: number;
    readonly cameraFar?: number;
    /** Shadow map size (per layer). Default 1024. */
    readonly mapSize?: number;
    /** Shadow strength (0..1). Default 0.5. */
    readonly strength?: number;
    /** Residual normalized-depth bias for the experimental projected-source pass. Default 0.003. */
    readonly bias?: number;
    /** Cube texture layers for alpha-discard casters. */
    readonly cubeTextureLayers?: ReadonlyMap<number, Texture>;
}
export interface StarMadePointLightShadowPipeline {
    /** Render all source shadow maps. Call once per frame before main render. */
    render(renderer: WebGLRenderer): void;
    /**
     * Apply combined shadow params to a cube ShaderMaterial.
     * Uses mapArrayMode "blockSources" when a shared array render target is used.
     */
    applyToCubeMaterial(material: ShaderMaterial, strength?: number): void;
    /** Apply combined shadow params to all LOD ShaderMaterials in a hierarchy. */
    applyToLodObject3D(root: Object3D, strength?: number): number;
    /**
     * Add a caster Object3D to all shadow scenes.
     * Material types (LOD, cube, cube-alpha, generic) are auto-detected from material names.
     * The options parameter is accepted for compatibility but ignored — detection is automatic.
     */
    addCaster(root: Object3D, options?: {
        readonly alphaDiscard?: boolean;
        readonly isLod?: boolean;
    }): void;
    /** Resulting StarMadeShadowParams, available for manual application. */
    readonly shadowParams: StarMadeShadowParams;
    /** Shared WebGLArrayRenderTarget (one layer per source). */
    readonly renderTarget: WebGLArrayRenderTarget;
    readonly mapSize: number;
    readonly strength: number;
    readonly bias: number;
    readonly sourceCount: number;
    readonly casterMeshCount: number;
    readonly casterTriangleCount: number;
}
/**
 * Creates an experimental multi-source projected shadow pipeline.
 * This is not StarMade's voxel block-light propagation. It uses one orthographic
 * depth pass per source,
 * stored in a WebGLArrayRenderTarget, sampled via mapArrayMode "blockSources".
 */
export declare function createStarMadePointLightShadowPipeline(options: StarMadePointLightShadowOptions): StarMadePointLightShadowPipeline;
//# sourceMappingURL=shadowPipeline.d.ts.map