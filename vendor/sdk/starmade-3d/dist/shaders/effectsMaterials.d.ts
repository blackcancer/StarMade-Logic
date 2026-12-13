/**
 * P9 — World, Post-Process, And Effects Pipeline
 *
 * Opt-in effect modules. Each function creates an isolated ShaderMaterial.
 * None of these affect the cube/LOD/shadow pipeline when not used.
 *
 * Ported from StarMade-Open shader sources:
 *   - gamma/gamma.frag.glsl
 *   - bloom/simplebloom.frag.glsl
 *   - thruster/thruster.{frag,vert}.glsl
 *   - simplebeam/simplebeam.{frag,vert}.glsl
 *   - sky/sky.{fsh,vsh}
 */
import { ShaderMaterial, type Texture, Vector4 } from "three";
/**
 * Creates a gamma correction post-process material.
 * Mirror of `data/shader/gamma/gamma.frag.glsl`.
 *
 * Apply to a full-screen quad after rendering the scene to a render target.
 *
 * @param gammaInv  1/gamma value. Default 1/2.2 ≈ 0.4545 (sRGB).
 * @param texture   The rendered scene texture.
 */
export declare function createStarMadeGammaMaterial(options?: {
    readonly gammaInv?: number;
    readonly texture?: Texture | null;
}): ShaderMaterial;
/**
 * Creates a simple bloom post-process material.
 * Mirror of `data/shader/bloom/simplebloom.frag.glsl`.
 *
 * Cross-shaped Gaussian-like blur with threshold cutoff.
 * Apply to a full-screen quad over the scene.
 *
 * @param texture   The rendered scene texture.
 * @param blurStep  Pixel offset per blur sample. Default 0.005.
 * @param threshold Brightness threshold for bloom contribution. Default 0.3.
 * @param strength  Bloom multiplier. Default 1.2.
 */
export declare function createStarMadeSimpleBloomMaterial(options?: {
    readonly texture?: Texture | null;
    readonly blurStep?: number;
    readonly threshold?: number;
    readonly strength?: number;
}): ShaderMaterial;
/**
 * Creates a StarMade thruster plume material.
 * Mirror of `data/shader/thruster/thruster.{frag,vert}.glsl`.
 *
 * Uses a 3D noise texture for turbulence. Apply to a cone/cylinder mesh
 * placed at the thruster nozzle.
 *
 * @param color0  Primary color + heatfactor in alpha channel.
 * @param color1  Secondary color.
 * @param ticks   Animation time (incremented per frame).
 */
export declare function createStarMadeThrusterMaterial(options?: {
    readonly color0?: Vector4;
    readonly color1?: Vector4;
    readonly ticks?: number;
    readonly noiseTex?: Texture | null;
}): ShaderMaterial;
/**
 * Creates a StarMade simple beam material.
 * Mirror of `data/shader/simplebeam/simplebeam.{frag,vert}.glsl`.
 *
 * Apply to a stretched quad mesh along the beam axis.
 *
 * @param color0   Primary color.
 * @param color1   Secondary color.
 * @param beamTime Animation time for pulse effect.
 * @param zoomFac  Zoom factor (0..1). Default 1.
 */
export declare function createStarMadeSimpleBeamMaterial(options?: {
    readonly color0?: Vector4;
    readonly color1?: Vector4;
    readonly beamTime?: number;
    readonly zoomFac?: number;
}): ShaderMaterial;
/**
 * Creates a StarMade sky/cloud material.
 * Mirror of `data/shader/sky/sky.{fsh,vsh}`.
 *
 * Apply to a large sphere around the scene (sky dome).
 *
 * @param cloudTexture   Cloud noise/diffuse texture.
 * @param normalTexture  Cloud normal map.
 * @param lightPos       Sun direction in world space.
 * @param cMove          Cloud animation time offset.
 * @param cSharp         Cloud sharpness (contrast).
 * @param cCover         Cloud coverage (0..1).
 */
export declare function createStarMadeSkyMaterial(options?: {
    readonly cloudTexture?: Texture | null;
    readonly normalTexture?: Texture | null;
    readonly lightPos?: Vector4;
    readonly cMove?: number;
    readonly cSharp?: number;
    readonly cCover?: number;
}): ShaderMaterial;
/**
 * Updates animation time uniforms on thruster or beam materials.
 * Call once per frame with elapsed time in seconds.
 */
export declare function updateStarMadeEffectTime(material: ShaderMaterial, deltaSeconds: number): void;
//# sourceMappingURL=effectsMaterials.d.ts.map