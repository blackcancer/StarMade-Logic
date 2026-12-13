import { DataArrayTexture, Matrix4, ShaderMaterial, type Object3D, type Texture, Vector2, Vector3, Vector4 } from "three";
import type { StarMadeCubeTexturePack } from "../textures/index.js";
export declare const STARMADE_CUBE_SHADER_VERTEX_ATTRIBUTE = "starMadeVertex";
export declare const STARMADE_OPENGL_LIGHT_SOURCE_SLOTS = 8;
/**
 * StarMade-Open default LOD distance threshold in world units.
 * Source: EngineSettings.LOD_DISTANCE_IN_THRESHOLD default = 100.0f.
 * LOD_THRESH_SQUARED = (threshold + 16)^2 in SegmentDrawer.java.
 */
export declare const STARMADE_LOD_DISTANCE_THRESHOLD_DEFAULT = 100;
export declare const STARMADE_LOD_THRESH_SQUARED_DEFAULT: number;
export interface StarMadeShadowParams {
    readonly mapArray?: Texture | null | undefined;
    readonly maps?: readonly (Texture | null | undefined)[];
    readonly matrices?: readonly (Matrix4 | null | undefined)[];
    readonly mapArrayMode?: "splits" | "blockSources";
    /** Source colors used by blockSources shadow-map arrays. Classic StarMade-Open split shadows still use scalar shadowCoef(). */
    readonly colors?: readonly (Vector3 | null | undefined)[];
    readonly strength?: number;
    readonly bias?: number;
    readonly texelSize?: Vector2;
    /** StarMade-Open ShadowParams.texSize: x = map size, y = 1 / map size. */
    readonly texSize?: Vector2;
    /** StarMade-Open ShadowParams.far_d split thresholds in camera depth space. */
    readonly farDistances?: Vector4;
    readonly splits?: number;
}
export interface StarMadeCubeShaderMaterialOptions {
    /** Resolve local light per fragment from the geometry's face-light atlas. */
    readonly faceLightAtlas?: boolean;
    readonly textureLayers?: ReadonlyMap<number, Texture> | null;
    readonly normalTextureLayers?: ReadonlyMap<number, Texture> | null;
    readonly textureArray?: DataArrayTexture | null;
    readonly normalTextureArray?: DataArrayTexture | null;
    readonly overlayMap?: Texture | null;
    readonly blended?: boolean;
    readonly alphaDiscard?: boolean;
    readonly doubleSided?: boolean;
    readonly selectTime?: number;
    readonly extraAlpha?: number;
    readonly density?: number;
    readonly animationTime?: number;
    /** Camera near plane distance. Used by shadow.glsl and depth shaders. Default 0.1. */
    readonly zNear?: number;
    /** Camera far plane distance. Used by shadow.glsl and depth shaders. Default 600. */
    readonly zFar?: number;
    /** Elapsed time in seconds, incremented each frame. Used by virtual/animated shaders. Default 0. */
    readonly uTime?: number;
    readonly spotCount?: number;
    readonly normalDebugMode?: number;
    readonly normalStrength?: number;
    readonly lightPosition?: Vector3;
    readonly viewPosition?: Vector3;
    /** Sun light configuration; feeds lightPos, ambient, diffuse, specular, starMadeLightSources[0]. */
    readonly sun?: StarMadeSceneSunOptions;
    readonly lodShadowMap?: Texture | null;
    readonly lodShadowMatrix?: Matrix4 | null;
    readonly lodShadowMap1?: Texture | null;
    readonly lodShadowMatrix1?: Matrix4 | null;
    readonly lodShadowMap2?: Texture | null;
    readonly lodShadowMatrix2?: Matrix4 | null;
    readonly lodShadowStrength?: number;
    readonly lodShadowBias?: number;
    readonly lodShadowTexelSize?: Vector2;
    readonly shadowParams?: StarMadeShadowParams;
}
export interface StarMadeCubeTextureArrayOptions {
    readonly layers?: readonly number[];
    readonly source?: "color" | "normal";
}
export interface StarMadeSceneSunOptions {
    /** Positional light in world space, before the camera transform; never normalized. */
    readonly position?: Vector3;
    /** @deprecated Legacy alias for position, not a directional-light vector. */
    readonly direction?: Vector3;
    /** Ambient light color. Default: (0.45, 0.45, 0.45). */
    readonly ambient?: Vector3;
    /** Diffuse light color. Default: (1, 1, 1). */
    readonly diffuse?: Vector3;
    /** Specular light color. Default: (0.45, 0.45, 0.45). */
    readonly specular?: Vector3;
    /** Source ambient contributed to gl_LightSource[0]. Default: (0.05, 0.05, 0.05). */
    readonly sourceAmbient?: Vector3;
}
export interface StarMadeLodShaderMaterialOptions {
    readonly mainTexture?: Texture | null;
    readonly emissiveTexture?: Texture | null;
    readonly normalTexture?: Texture | null;
    readonly emissiveOn?: boolean;
    readonly blended?: boolean;
    /** Cutout threshold shared by the color and shadow passes. */
    readonly alphaTest?: number;
    readonly lightPosition?: Vector3;
    readonly viewPosition?: Vector3;
    readonly shadowParams?: StarMadeShadowParams;
    /** Sun light configuration; feeds lightPos + starMadeLightSources[0]. */
    readonly sun?: StarMadeSceneSunOptions;
}
export interface StarMadeCubeShadowDepthMaterialOptions {
    readonly alphaDiscard?: boolean;
    readonly animationTime?: number;
    readonly lodThreshold?: number;
    readonly mainTexture0?: Texture | null;
    readonly mainTexture1?: Texture | null;
    readonly mainTexture2?: Texture | null;
    readonly mainTexture3?: Texture | null;
    readonly mainTexture7?: Texture | null;
}
export interface StarMadeLodShadowDepthMaterialOptions {
    readonly lightPosition?: Vector3;
}
export type StarMadeLodLightVec = readonly [number, number, number];
export type StarMadeLodLightDiffuse = readonly [number, number, number, number];
export interface StarMadeLodLightUniforms {
    readonly lightVec: readonly StarMadeLodLightVec[];
    readonly lightDiffuse: readonly StarMadeLodLightDiffuse[];
    readonly axisLight?: readonly StarMadeLodLightVec[];
}
/**
 * Preview lighting defaults. The host must supply the actual sector light position
 * to reproduce a game frame; a normalized shadow direction is not a light position.
 */
export declare const STARMADE_SCENE_LIGHTING_DEFAULTS: {
    readonly sunPosition: Vector3;
    readonly sunDirection: Vector3;
    readonly ambient: Vector3;
    readonly diffuse: Vector3;
    readonly specular: Vector3;
    readonly sourceAmbient: Vector3;
};
export declare function starMadeCubeTextureArraySourceY(targetY: number, height: number): number;
export declare function applyStarMadeCubeTextureArrayTileGutters(data: Uint8Array, layerOffset: number, width: number, height: number, tileSize: number, gutterSize?: number): void;
export declare function createStarMadeCubeShaderMaterial(options?: StarMadeCubeShaderMaterialOptions): ShaderMaterial;
export declare function applyStarMadeShadowParamsToShaderMaterial(material: ShaderMaterial, shadowParams: StarMadeShadowParams): void;
export declare function applyStarMadeShadowParamsToCubeShaderMaterial(material: ShaderMaterial, shadowParams: StarMadeShadowParams): void;
export declare function applyStarMadeShadowParamsToLodShaderMaterial(material: ShaderMaterial, shadowParams: StarMadeShadowParams): void;
export declare function applyStarMadeShadowParamsToLodObject3D(root: Object3D, shadowParams: StarMadeShadowParams): number;
export declare function applyStarMadeLodBlockLightToShaderMaterial(material: ShaderMaterial, lighting: StarMadeLodLightUniforms): boolean;
export declare function collectStarMadeLodShaderMaterials(root: Object3D): ShaderMaterial[];
export declare function applyStarMadeLodBlockLightToObject3D(root: Object3D, lighting: StarMadeLodLightUniforms): number;
/**
 * @deprecated Use applyStarMadeSceneSunToShaderMaterial with StarMadeSceneSunOptions.
 * Delegates to applyStarMadeSceneSunToShaderMaterial for backward compatibility.
 */
export declare function applyStarMadeSunToLodShaderMaterial(material: ShaderMaterial, sunDirection: Vector3, options?: {
    readonly ambient?: Vector3;
    readonly diffuse?: Vector3;
    readonly specular?: Vector3;
}): void;
/**
 * @deprecated Use applyStarMadeSceneSunToLodObject3D with StarMadeSceneSunOptions.
 * Delegates to applyStarMadeSceneSunToLodObject3D for backward compatibility.
 */
export declare function applyStarMadeSunToLodObject3D(root: Object3D, sunDirection: Vector3, options?: Parameters<typeof applyStarMadeSunToLodShaderMaterial>[2]): number;
export interface StarMadeBlockLightSpotSource {
    /** Scene/world-space position [x,y,z] of the light source block before view transform. */
    readonly position: readonly [number, number, number];
    /** Normalized RGB color contribution (0..1 per channel). */
    readonly color: readonly [number, number, number, number];
    /** Whether this source is active. Defaults to true. */
    readonly active?: boolean;
}
/**
 * Feeds active block-light sources into a cube ShaderMaterial's spot-light slots.
 * Selects up to `maxSources` active sources closest to `centerPosition`,
 * writes them into `starMadeLightSources[1..N]`, and sets `spotCount = N`.
 *
 * The selected source list is stored on the material so callers can update the
 * positions to view space every frame. StarMade-Open's fixed-function light
 * positions are eye-space by the time cubeTArray.fsh runs.
 *
 * @param material  cube ShaderMaterial created by createStarMadeCubeShaderMaterial
 * @param sources   block-light sources from StarMadeBlockLightVolume.sources
 * @param centerPosition  world-space center used to rank nearest sources
 * @param maxSources  max slots to fill (default is every block-light slot)
 */
export declare function applyStarMadeBlockLightSourcesToCubeShaderMaterial(material: ShaderMaterial, sources: readonly StarMadeBlockLightSpotSource[], centerPosition: readonly [number, number, number], maxSources?: number): number;
export declare function updateStarMadeBlockLightSourcesViewSpace(material: ShaderMaterial, viewMatrix: Matrix4): number;
/**
 * Applies scene sun parameters to a cube or LOD ShaderMaterial.
 * Updates: lightPos, ambient, diffuse, specular, starMadeFrontMaterial, starMadeLightSources[0].
 */
export declare function applyStarMadeSceneSunToShaderMaterial(material: ShaderMaterial, sun: StarMadeSceneSunOptions): void;
/**
 * Reproduces OpenGL's positional GL_LIGHT0 upload in eye space.
 *
 * @param material - Cube or LOD material with a stored world-space sun position.
 * @param viewMatrix - The current camera's matrixWorldInverse (not model-view).
 * @returns True when the eye-space light was updated; false for unrelated materials.
 * @remarks Each update starts from immutable world coordinates. Camera movement,
 * multiple cameras, and repeated draws never accumulate previous transforms.
 */
export declare function updateStarMadeSceneSunViewSpace(material: ShaderMaterial, viewMatrix: Matrix4): boolean;
/**
 * Applies scene sun to all LOD ShaderMaterials in a scene graph.
 * Returns number of materials updated.
 */
export declare function applyStarMadeSceneSunToLodObject3D(root: Object3D, sun: StarMadeSceneSunOptions): number;
export declare function createStarMadeCubeShadowDepthMaterial(options?: StarMadeCubeShadowDepthMaterialOptions): ShaderMaterial;
export declare function createStarMadeLodShadowDepthMaterial(options?: StarMadeLodShadowDepthMaterialOptions): ShaderMaterial;
export declare function createStarMadeLodShaderMaterial(options?: StarMadeLodShaderMaterialOptions): ShaderMaterial;
export declare function createStarMadeCubeTextureArray(texturePack: StarMadeCubeTexturePack, options?: StarMadeCubeTextureArrayOptions): Promise<DataArrayTexture>;
export interface StarMadeCubeSpotLight {
    /** View-space position of the spot light. */
    readonly position: Vector3;
    /** Normalized RGB color (0..1 per channel). */
    readonly color: readonly [number, number, number];
    /** Light intensity multiplier. */
    readonly intensity: number;
}
/**
 * Writes spot-light sources into a cube ShaderMaterial via the existing
 * starMadeLightSources uniform (slots 1..maxSlots, slot 0 reserved for sun).
 *
 * This is a thin wrapper: prefer applyStarMadeBlockLightSourcesToCubeShaderMaterial
 * for automatic source selection. Use this function when you already have a
 * pre-computed, view-space StarMadeCubeSpotLight list.
 */
export declare function setStarMadeCubeShaderSpotLights(material: ShaderMaterial, spotLights: readonly StarMadeCubeSpotLight[], maxSlots?: number): void;
/**
 * Converts StarMadeBlockLightSpotSource world-space sources into view-space
 * StarMadeCubeSpotLight entries ready for setStarMadeCubeShaderSpotLights.
 *
 * @param sources     Active block-light sources in world/scene space.
 * @param viewMatrix  Camera matrixWorldInverse (world-to-view transform).
 * @param maxSlots    Maximum slots to fill (default 7).
 */
export declare function createStarMadeCubeSpotLightsFromBlockLights(sources: readonly StarMadeBlockLightSpotSource[], viewMatrix: Matrix4, maxSlots?: number): StarMadeCubeSpotLight[];
export interface StarMadeCubeVertexLightingUniforms {
    /** Multiplier on the raw StarMade block-light channel value. Default 1. */
    readonly cubeBlockLightIntensityScale: number;
    /** Constant attenuation factor for the compat spot pipeline. Default 1. */
    readonly cubeBlockLightAttenuationConstant: number;
    /** Linear attenuation factor. Default 0. */
    readonly cubeBlockLightAttenuationLinear: number;
}
export declare const STARMADE_CUBE_VERTEX_LIGHTING_DEFAULTS: StarMadeCubeVertexLightingUniforms;
/**
 * Updates vertex-lighting uniform overrides on a cube ShaderMaterial.
 * These control the intensity scaling used by the compat block-light pipeline.
 */
export declare function setStarMadeCubeShaderVertexLighting(material: ShaderMaterial, opts: Partial<StarMadeCubeVertexLightingUniforms>): void;
export interface StarMadeLodBlockLightSample {
    /** World-space direction from the receiver toward the light source, normalized. */
    readonly direction: readonly [number, number, number];
    /**
     * Diffuse contribution rgba where w = normalized linear gather value.
     * The LOD shader does: min(1.0, w * extraLight) where extraLight = 8.0.
     */
    readonly diffuse: readonly [number, number, number, number];
}
/**
 * Writes pre-computed LOD block-light samples into a LOD ShaderMaterial.
 * Feeds lightVec[0..N] and lightDiffuse[0..N].
 */
export declare function setStarMadeLodShaderBlockLightSamples(material: ShaderMaterial, samples: readonly StarMadeLodBlockLightSample[]): void;
/**
 * Builds LOD block-light samples from block-light sources, for feeding into
 * setStarMadeLodShaderBlockLightSamples. Selects the nearest sources by distance
 * to worldPosition, normalizes direction, and normalizes w by STARMADE_OCCLUSION_COLOR_PERM.
 *
 * @param sources      Active block-light sources (world-space positions).
 * @param worldPosition World-space center of the LOD object.
 * @param maxSlots     Max samples to return (default 4, matching lodcube.frag.glsl lightVec[4]).
 */
export declare function buildStarMadeLodLightSamples(sources: readonly StarMadeBlockLightSpotSource[], worldPosition: readonly [number, number, number], maxSlots?: number): StarMadeLodBlockLightSample[];
/**
 * Updates time-dependent uniforms on a cube ShaderMaterial each frame.
 * Call this once per animation frame before rendering.
 *
 * @param material  Cube ShaderMaterial from createStarMadeCubeShaderMaterial.
 * @param deltaSeconds  Time elapsed since last frame in seconds.
 */
export declare function updateStarMadeCubeShaderTime(material: ShaderMaterial, deltaSeconds: number): void;
/**
 * Updates camera clip-plane uniforms on a cube ShaderMaterial.
 * Call this when the camera changes or once per frame.
 *
 * @param material  Cube ShaderMaterial from createStarMadeCubeShaderMaterial.
 * @param near  Camera near plane distance.
 * @param far   Camera far plane distance.
 */
export declare function updateStarMadeCubeShaderClipPlanes(material: ShaderMaterial, near: number, far: number): void;
/**
 * StarMade-Open allLight uniform values, mirroring CubeMeshQuadsShader13 / SegmentDrawer.
 *
 * -   = normal rendering (block-light + shadow)
 * -   = build-mode overlay (triggers visible,  define active)
 * -   = lighten (build-mode lighten tool, fully lit geometry)
 * -   = lighten + build overlay
 */
export type StarMadeAllLightMode = 0 | 1 | 2 | 3;
/**
 * Updates the  uniform on a cube ShaderMaterial.
 * Call this to switch build-mode visibility or the lighten state.
 *
 * StarMade-Open sets allLight > 1 to bypass block-light computation entirely;
 * allLight == 1 activates the  overlay path in the vertex shader.
 *
 * @param material  Cube ShaderMaterial from createStarMadeCubeShaderMaterial.
 * @param mode      0 = normal, 1 = build-overlay, 2 = lighten, 3 = lighten+overlay.
 */
export declare function setStarMadeCubeShaderAllLight(material: ShaderMaterial, mode: StarMadeAllLightMode): void;
/**
 * Updates the  uniform on a cube ShaderMaterial.
 *
 * StarMade-Open  sets  to the
 * modelView × projection product (MVP). In Three.js terms this is
 * .
 *
 * For the segment renderer where mesh is at world origin: pass
 *  as  and
 * as .
 *
 * Call once per frame before rendering.
 */
export declare function updateStarMadeCubeShaderMVP(material: ShaderMaterial, viewMatrix: Matrix4, projMatrix: Matrix4): void;
//# sourceMappingURL=cubeShaderMaterial.d.ts.map