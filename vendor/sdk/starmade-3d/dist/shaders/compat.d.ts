export type StarMadeShaderStage = "vertex" | "fragment";
export type StarMadeShaderThreeCompatTarget = "webgl1" | "webgl2";
export interface StarMadeShaderThreeCompatOptions {
    readonly stage: StarMadeShaderStage;
    readonly lightSourceCount?: number;
    readonly target?: StarMadeShaderThreeCompatTarget;
    readonly vertexAttributeName?: string;
}
export interface StarMadeShaderThreeCompatResult {
    readonly source: string;
    readonly warnings: readonly string[];
}
export declare function adaptStarMadeShaderToThree(source: string, options: StarMadeShaderThreeCompatOptions): StarMadeShaderThreeCompatResult;
//# sourceMappingURL=compat.d.ts.map