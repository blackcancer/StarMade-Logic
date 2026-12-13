import { type StarMadeShaderProgramId } from "./programs.js";
import { type StarMadeShaderPreprocessOptions } from "./preprocess.js";
export interface StarMadeShaderSymbol {
    readonly name: string;
    readonly type: string;
    readonly arraySize?: number;
}
export interface StarMadeShaderInspection {
    readonly path?: string;
    readonly version?: string;
    readonly imports: readonly string[];
    readonly extensions: readonly string[];
    readonly defines: readonly string[];
    readonly conditionalDefines: readonly string[];
    readonly uniforms: readonly StarMadeShaderSymbol[];
    readonly attributes: readonly StarMadeShaderSymbol[];
    readonly varyings: readonly StarMadeShaderSymbol[];
    readonly outputs: readonly StarMadeShaderSymbol[];
    readonly legacyBuiltIns: readonly string[];
    readonly usesLegacyBuiltIns: boolean;
    readonly usesTextureArrays: boolean;
}
export interface StarMadeShaderProgramInspection {
    readonly id: StarMadeShaderProgramId;
    readonly vertex: StarMadeShaderInspection;
    readonly fragment: StarMadeShaderInspection;
}
export declare function inspectStarMadeShaderSource(source: string, path?: string): StarMadeShaderInspection;
export declare function inspectEmbeddedStarMadeShader(path: string): StarMadeShaderInspection;
export declare function inspectPreprocessedEmbeddedStarMadeShader(path: string, options?: StarMadeShaderPreprocessOptions): StarMadeShaderInspection;
export declare function inspectStarMadeShaderProgram(id: StarMadeShaderProgramId, options?: StarMadeShaderPreprocessOptions): StarMadeShaderProgramInspection;
//# sourceMappingURL=inspect.d.ts.map