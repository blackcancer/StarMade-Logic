import type { LoadingManager, Object3D } from "three";
import { OgreMaxLoader } from "../vendor/OgreMaxLoader.js";
export { OgreMaxLoader };
export interface StarMadeLodModelDefinition {
    readonly name: string;
    readonly filename: string;
    readonly relpath: string;
}
export interface StarMadeLodModelReference extends StarMadeLodModelDefinition {
    readonly sceneUrl: string;
    readonly texturePath: string;
}
export interface StarMadeLodModelLoadOptions {
    readonly manager?: LoadingManager;
}
export declare function parseStarMadeLodModelDefinitions(xml: string): readonly StarMadeLodModelDefinition[];
export declare function createStarMadeLodModelRegistry(definitions: readonly StarMadeLodModelDefinition[]): ReadonlyMap<string, StarMadeLodModelDefinition>;
export declare function resolveStarMadeLodModelReference(modelName: string, registry: ReadonlyMap<string, StarMadeLodModelDefinition>, baseUrl?: string): StarMadeLodModelReference | null;
export declare function loadStarMadeLodModel(modelReference: StarMadeLodModelReference, options?: StarMadeLodModelLoadOptions): Promise<Object3D>;
//# sourceMappingURL=lodModels.d.ts.map