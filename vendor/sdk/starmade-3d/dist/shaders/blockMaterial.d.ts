import { type ColorRepresentation, ShaderMaterial, type Texture, Vector3 } from "three";
import type { StarMadeCubeTexturePack } from "../textures/index.js";
export interface StarMadeBlockMaterialOptions {
    readonly map?: Texture | null;
    readonly overlayMap?: Texture | null;
    readonly tint?: ColorRepresentation;
    readonly transparent?: boolean;
    readonly opacity?: number;
    readonly alphaTest?: number;
    readonly selectTime?: number;
    readonly emissionStrength?: number;
    readonly blockLightColor?: ColorRepresentation;
    readonly ambientColor?: ColorRepresentation;
    readonly sunColor?: ColorRepresentation;
    readonly sunDirection?: Vector3;
}
export declare const STARMADE_CUBE_LIGHTING_DEFAULTS: {
    readonly shininess: 30;
    readonly specularPower: 0.5;
    readonly sunOcclusionStrength: 1.1;
    readonly diffuseStrength: 1.3;
    readonly staticAmbient: 0.05;
    readonly occlusionStrength: 0.2;
};
export declare const starMadeBlockVertexShader = "\nvarying vec2 vUv;\nvarying vec3 vNormal;\nvarying vec3 vViewPosition;\n\nvoid main() {\n  vUv = uv;\n  vNormal = normalize(normalMatrix * normal);\n\n  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);\n  vViewPosition = mvPosition.xyz;\n  gl_Position = projectionMatrix * mvPosition;\n}\n";
export declare const starMadeBlockFragmentShader = "\nprecision highp float;\n\nuniform sampler2D mainTex;\nuniform sampler2D overlayTex;\nuniform bool useMainTex;\nuniform bool useOverlayTex;\nuniform vec3 tintColor;\nuniform vec3 ambientColor;\nuniform vec3 sunColor;\nuniform vec3 sunDirection;\nuniform vec3 blockLightColor;\nuniform float opacity;\nuniform float alphaTest;\nuniform float selectTime;\nuniform float emissionStrength;\nuniform float shininess;\nuniform float specularPower;\nuniform float sunOcclusionStrength;\nuniform float diffuseStrength;\nuniform float staticAmbient;\nuniform float occlusionStrength;\n\nvarying vec2 vUv;\nvarying vec3 vNormal;\nvarying vec3 vViewPosition;\n\nvec3 calculateStarMadeCubeLight(vec3 color, vec3 normalDirection, vec3 viewDirection) {\n  vec3 norm = normalize(normalDirection);\n  vec3 viewDir = normalize(viewDirection);\n  vec3 lightDir = normalize(sunDirection);\n\n  float sunOcclusion = sunOcclusionStrength;\n  vec3 ambient = (blockLightColor * color) + (staticAmbient * color) + (occlusionStrength * sunOcclusion * color);\n\n  float diff = min(1.0, max(dot(norm, lightDir), 0.0) * diffuseStrength);\n  vec3 diffuse = diff * color * sunOcclusion;\n\n  vec3 reflectDir = normalize(-reflect(lightDir, norm));\n  float spec = pow(max(dot(reflectDir, viewDir), 0.0), shininess);\n  float totalSpecular = specularPower * spec * sunOcclusion;\n  vec3 specular = vec3(totalSpecular) * 0.3 + totalSpecular * 0.7 * color;\n  specular *= vec3(1.0, 0.95, 0.85);\n\n  return (ambientColor * ambient) + (sunColor * (diffuse + specular));\n}\n\nvoid main() {\n  vec4 texel = useMainTex ? texture2D(mainTex, vUv) : vec4(1.0);\n\n  if (useOverlayTex) {\n    vec4 overlay = texture2D(overlayTex, vUv);\n    texel = mix(texel, overlay, overlay.a);\n  }\n\n  texel.rgb *= tintColor;\n  float alpha = texel.a * opacity;\n\n  if (alpha < alphaTest) {\n    discard;\n  }\n\n  vec3 lit = calculateStarMadeCubeLight(texel.rgb, vNormal, -vViewPosition);\n  vec3 emissive = texel.rgb * emissionStrength;\n\n  gl_FragColor = vec4(max(lit, emissive) + vec3(selectTime), alpha);\n}\n";
export declare function createStarMadeBlockMaterial(options?: StarMadeBlockMaterialOptions): ShaderMaterial;
export declare function createStarMadeBlockMaterials(texturePack: StarMadeCubeTexturePack, options?: Omit<StarMadeBlockMaterialOptions, "map" | "overlayMap">): ShaderMaterial[];
//# sourceMappingURL=blockMaterial.d.ts.map