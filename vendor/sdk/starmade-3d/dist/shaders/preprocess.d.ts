import { type StarMadeShaderProgramId } from "./programs.js";
export interface StarMadeShaderPreprocessOptions {
    readonly defines?: Iterable<string>;
    readonly includeDefaultDefines?: boolean;
    readonly sources?: Readonly<Record<string, string>>;
    readonly strictConditionals?: boolean;
}
export interface PreprocessedStarMadeShaderProgram {
    readonly id: StarMadeShaderProgramId;
    readonly vertexPath: string;
    readonly fragmentPath: string;
    readonly defines: readonly string[];
    readonly vertexShader: string;
    readonly fragmentShader: string;
}
export declare function preprocessStarMadeShader(source: string, options?: StarMadeShaderPreprocessOptions): string;
export declare function listEmbeddedStarMadeShaderPaths(): readonly string[];
export declare function hasEmbeddedStarMadeShader(path: string): boolean;
export declare function getEmbeddedStarMadeShaderSource(path: string): string;
export declare function preprocessEmbeddedStarMadeShader(path: string, options?: StarMadeShaderPreprocessOptions): string;
export declare function preprocessStarMadeShaderProgram(id: StarMadeShaderProgramId, options?: StarMadeShaderPreprocessOptions): PreprocessedStarMadeShaderProgram;
export declare function normalizeStarMadeShaderPath(path: string): string;
//# sourceMappingURL=preprocess.d.ts.map