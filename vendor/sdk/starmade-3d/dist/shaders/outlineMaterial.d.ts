/**
 * P8 — Outline / edge-detection post-process overlay.
 *
 * Ports StarMade-Open `data/shader/outline/outline.*` (Toon Lines shader).
 * The outline pass reads a rendered texture + depth buffer and highlights edges.
 *
 * Usage: render the scene to a WebGLRenderTarget, then render a screen-quad
 * with createStarMadeOutlineMaterial() over the main canvas.
 */
import { ShaderMaterial, type Texture, Vector2 } from "three";
/** Default 3×3 Sobel-like kernel offsets for a 1920×1080 viewport. */
export declare function starMadeOutlineTextureCoordinateOffsets(width: number, height: number): Vector2[];
/**
 * Creates a StarMade-Open outline post-process material.
 * Mirror of `data/shader/outline/outline.*` (edge detection via depth sampling).
 *
 * Render the scene to a render target, then draw a full-screen quad with this
 * material to composite outline edges over the scene.
 *
 * @param renderedTexture  The color texture from the scene render target.
 * @param depthTexture     The depth texture from the scene render target.
 * @param meshForce        Transparency of the underlying mesh (0=transparent,1=opaque). Default 0.5.
 * @param viewportSize     Viewport dimensions in pixels.
 */
export declare function createStarMadeOutlineMaterial(options?: {
    readonly renderedTexture?: Texture | null;
    readonly depthTexture?: Texture | null;
    readonly meshForce?: number;
    readonly viewportSize?: Vector2;
}): ShaderMaterial;
//# sourceMappingURL=outlineMaterial.d.ts.map