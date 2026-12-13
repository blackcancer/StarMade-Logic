import { applyStarMadeShadowParamsToCubeShaderMaterial, applyStarMadeShadowParamsToLodObject3D } from "../shaders/cubeShaderMaterial.js";
import { bindStarMadeDirectionalShadowRoots, createStarMadeDirectionalShadowPipeline, createStarMadePointLightShadowPipeline } from "../shaders/shadowPipeline.js";
/**
 * Creates a unified StarMade shadow pipeline combining:
 * - one directional (sun) shadow map pass
 * - optionally one multi-source point-light block shadow pass
 *
 * Automatically adds all caster passes to both pipelines and wires the
 * directional shadow to the scene root via bindStarMadeDirectionalShadowRoot.
 */
export function createStarMadeCubeShadowPipeline(options) {
    const { sceneBounds, casterPasses = [], pointLightSources, sunDirection, mapSize, directionalStrength, pointLightStrength, bias, cubeTextureLayers } = options;
    // Directional (sun) pipeline
    const directional = createStarMadeDirectionalShadowPipeline({
        sceneBounds,
        lightDirection: sunDirection,
        viewCamera: options.viewCamera,
        mapSize,
        strength: directionalStrength,
        bias,
        cubeTextureLayers
    });
    // Bind caster roots to directional pipeline
    bindStarMadeDirectionalShadowRoots(directional, casterPasses.map((pass) => pass.root));
    // Point-light pipeline (optional)
    let pointLight = null;
    if (pointLightSources && pointLightSources.length > 0) {
        const center = options.pointLightCenter ?? (() => {
            const c = sceneBounds.getCenter(sceneBounds.min.clone());
            return c;
        })();
        pointLight = createStarMadePointLightShadowPipeline({
            sources: pointLightSources,
            receiverCenter: center,
            mapSize,
            strength: pointLightStrength,
            bias,
            cubeTextureLayers
        });
        for (const pass of casterPasses) {
            pointLight.addCaster(pass.root);
        }
    }
    return {
        render(renderer) {
            directional.render(renderer);
            pointLight?.render(renderer);
        },
        applyToScene(cubeMaterial, lodRoots) {
            applyStarMadeShadowParamsToCubeShaderMaterial(cubeMaterial, directional.shadowParams);
            for (const root of lodRoots ?? []) {
                applyStarMadeShadowParamsToLodObject3D(root, directional.shadowParams);
            }
        },
        get directional() { return directional; },
        get pointLight() { return pointLight; }
    };
}
//# sourceMappingURL=createStarMadeCubeShadowPipeline.js.map