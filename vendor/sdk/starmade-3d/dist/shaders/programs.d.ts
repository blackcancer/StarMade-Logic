export type StarMadeShaderProgramId = "cube.simple" | "cube.quads13" | "cube.shadow" | "cube.depth" | "cube.lod" | "cube.lodShadow" | "cube.shield" | "cube.jump";
export interface StarMadeShaderProgramDefinition {
    readonly id: StarMadeShaderProgramId;
    readonly label: string;
    readonly vertexPath: string;
    readonly fragmentPath: string;
    readonly defaultDefines: readonly string[];
    readonly optionalDefines: readonly string[];
    readonly notes: string;
}
export declare const STARMADE_SHADER_PROGRAMS: Readonly<Record<StarMadeShaderProgramId, StarMadeShaderProgramDefinition>>;
export declare function listStarMadeShaderPrograms(): readonly StarMadeShaderProgramDefinition[];
export declare function getStarMadeShaderProgram(id: StarMadeShaderProgramId): StarMadeShaderProgramDefinition;
//# sourceMappingURL=programs.d.ts.map