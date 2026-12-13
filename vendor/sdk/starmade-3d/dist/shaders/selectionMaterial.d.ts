/**
 * P8 — Selection, Build Overlays, And Interaction Visuals
 *
 * Ports StarMade-Open selection shader passes:
 *   - selectionSolid: flat colored overlay for a selected structure
 *   - selectionSingle: textured overlay (block texture + selectionColor tint)
 *   - selectTime: pulsation uniform already on the cube material
 *   - build-mode: controlled via setStarMadeCubeShaderAllLight + onlyInBuildMode flag
 */
import { ShaderMaterial, type Texture, Vector4 } from "three";
/**
 * Creates a StarMade-Open selectionSolid overlay material.
 * Renders a uniform color over the selected geometry.
 * Mirror of `data/shader/cube/selectionSolid.*`.
 */
export declare function createStarMadeSelectionSolidMaterial(options?: {
    readonly color?: Vector4;
}): ShaderMaterial;
/**
 * Creates a StarMade-Open selectionSingle overlay material.
 * Renders the block texture tinted with selectionColor, with a zoom (texMult).
 * Mirror of `data/shader/cube/selectionSingle.*`.
 */
export declare function createStarMadeSelectionSingleMaterial(options?: {
    readonly mainTexture?: Texture | null;
    readonly color?: Vector4;
    readonly texMult?: number;
}): ShaderMaterial;
/**
 * Updates `selectTime` on a cube ShaderMaterial — controls the selection blink
 * effect in the StarMade cube vertex shader.
 *
 * StarMade-Open: SegmentDrawer sets `selectTime = timeMilli - blinkTime` while
 * `blinkTime > 0`, then resets to 0 when the blink period ends.
 *
 * @param material  Cube ShaderMaterial.
 * @param timeMs    Elapsed blink time in milliseconds (0 = no blink).
 */
export declare function updateStarMadeCubeShaderSelectTime(material: ShaderMaterial, timeMs: number): void;
//# sourceMappingURL=selectionMaterial.d.ts.map