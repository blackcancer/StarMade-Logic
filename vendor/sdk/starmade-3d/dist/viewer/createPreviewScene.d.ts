import { Mesh, PerspectiveCamera, Scene, type Texture } from "three";
import { type DecoderBlockDefinitionLike } from "../starmade/blockConfig.js";
import type { StarMadeCubeTexturePack } from "../textures/index.js";
export interface PreviewScene {
    readonly scene: Scene;
    readonly camera: PerspectiveCamera;
    readonly cube: Mesh;
}
export interface PreviewSceneOptions {
    readonly block?: DecoderBlockDefinitionLike;
    readonly map?: Texture | null;
    readonly overlayMap?: Texture | null;
    readonly texturePack?: StarMadeCubeTexturePack;
}
export declare function createPreviewScene(options?: PreviewSceneOptions): PreviewScene;
//# sourceMappingURL=createPreviewScene.d.ts.map