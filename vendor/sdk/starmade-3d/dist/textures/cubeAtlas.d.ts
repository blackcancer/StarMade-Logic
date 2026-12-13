import { Texture, TextureLoader, type Wrapping } from "three";
import { type StarMadeCubeAtlasLayout } from "../starmade/atlas.js";
export interface StarMadeCubeTexturePack {
    readonly layout: StarMadeCubeAtlasLayout;
    readonly layers: ReadonlyMap<number, Texture>;
    readonly normalLayers?: ReadonlyMap<number, Texture>;
    readonly overlay?: Texture;
}
export interface StarMadeCubeTexturePackOptions {
    readonly baseUrl: string;
    readonly customBaseUrl?: string;
    readonly pack?: string;
    readonly tileSize?: number;
    readonly includeCustom?: boolean;
    readonly includeOverlay?: boolean;
    readonly includeNormals?: boolean;
    readonly textureLoader?: TextureLoader;
    /** Request color, normal and overlay images together. */
    readonly parallel?: boolean;
    readonly wrapS?: Wrapping;
    readonly wrapT?: Wrapping;
}
export declare function loadStarMadeCubeTexturePack(options: StarMadeCubeTexturePackOptions): Promise<StarMadeCubeTexturePack>;
export declare function cubeTextureUrl(baseUrl: string, pack: string, tileSize: number, name: string): string;
export declare function customCubeTextureUrl(baseUrl: string, tileSize: number, name: string): string;
//# sourceMappingURL=cubeAtlas.d.ts.map