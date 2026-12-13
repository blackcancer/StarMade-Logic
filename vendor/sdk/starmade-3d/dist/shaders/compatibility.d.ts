import { type StarMadeShaderInspection } from "./inspect.js";
export type StarMadeShaderThreeCompatibilityTarget = "webgl1" | "webgl2";
export type StarMadeShaderThreeCompatibility = "direct" | "adaptable" | "requires-webgl2" | "requires-mapping";
export interface StarMadeShaderThreeCompatibilityAnalysis {
    readonly path: string;
    readonly compatibility: StarMadeShaderThreeCompatibility;
    readonly inspection: StarMadeShaderInspection;
    readonly supportedLegacyBuiltIns: readonly string[];
    readonly requiredMappings: readonly string[];
    readonly requiredFeatures: readonly string[];
}
export interface StarMadeShaderThreeCompatibilityReport {
    readonly total: number;
    readonly direct: number;
    readonly adaptable: number;
    readonly requiresWebgl2: number;
    readonly requiresMapping: number;
    readonly shaders: readonly StarMadeShaderThreeCompatibilityAnalysis[];
}
export interface StarMadeShaderThreeCompatibilityOptions {
    readonly target?: StarMadeShaderThreeCompatibilityTarget;
}
export declare function analyzeStarMadeShaderThreeCompatibility(inspection: StarMadeShaderInspection, options?: StarMadeShaderThreeCompatibilityOptions): StarMadeShaderThreeCompatibilityAnalysis;
export declare function analyzeEmbeddedStarMadeShaderThreeCompatibility(path: string, options?: StarMadeShaderThreeCompatibilityOptions): StarMadeShaderThreeCompatibilityAnalysis;
export declare function createEmbeddedStarMadeShaderThreeCompatibilityReport(paths?: readonly string[], options?: StarMadeShaderThreeCompatibilityOptions): StarMadeShaderThreeCompatibilityReport;
//# sourceMappingURL=compatibility.d.ts.map