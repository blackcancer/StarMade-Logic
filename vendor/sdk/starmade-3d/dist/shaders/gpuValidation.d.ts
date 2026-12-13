import { type StarMadeShaderThreeCompatTarget } from "./compat.js";
import type { StarMadeShaderProgramId } from "./programs.js";
export interface StarMadeThreeShaderProgramSourceOptions {
    readonly defines?: readonly string[];
    readonly includeDefaultDefines?: boolean;
    readonly lightSourceCount?: number;
    readonly target?: StarMadeShaderThreeCompatTarget;
    readonly vertexAttributeName?: string;
}
export interface StarMadeThreeShaderProgramSources {
    readonly id: StarMadeShaderProgramId;
    readonly target: StarMadeShaderThreeCompatTarget;
    readonly defines: readonly string[];
    readonly vertexSource: string;
    readonly fragmentSource: string;
    readonly vertexWarnings: readonly string[];
    readonly fragmentWarnings: readonly string[];
}
export interface StarMadeWebglShaderCompileResult {
    readonly ok: boolean;
    readonly log: string;
}
export interface StarMadeWebglProgramCompileResult {
    readonly ok: boolean;
    readonly vertex: StarMadeWebglShaderCompileResult;
    readonly fragment: StarMadeWebglShaderCompileResult;
    readonly programLog: string;
}
export declare function createStarMadeThreeShaderProgramSources(id: StarMadeShaderProgramId, options?: StarMadeThreeShaderProgramSourceOptions): StarMadeThreeShaderProgramSources;
export declare function compileStarMadeWebgl2ShaderProgram(gl: WebGL2RenderingContext, sources: Pick<StarMadeThreeShaderProgramSources, "vertexSource" | "fragmentSource">): StarMadeWebglProgramCompileResult;
//# sourceMappingURL=gpuValidation.d.ts.map