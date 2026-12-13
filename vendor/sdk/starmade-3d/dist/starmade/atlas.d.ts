export interface AtlasGrid {
    readonly columns: number;
    readonly rows: number;
    readonly uvInset?: number;
}
export interface StarMadeCubeTextureLayer {
    readonly layer: number;
    readonly textureIdOffset: number;
    readonly tileCount: number;
    readonly name: string;
}
export interface StarMadeCubeAtlasLayout {
    readonly tileSize: number;
    readonly columns: number;
    readonly rows: number;
    readonly uvInset: number;
    readonly layers: readonly StarMadeCubeTextureLayer[];
    readonly overlayName: string;
}
export interface TileUvRect {
    readonly u0: number;
    readonly v0: number;
    readonly u1: number;
    readonly v1: number;
}
export declare const STARMADE_CUBE_UV_INSET = 0.00485;
export declare function tileIdToUvRect(tileId: number, atlas: AtlasGrid): TileUvRect;
export declare function uvRectToQuad(rect: TileUvRect): readonly number[];
export declare function createStarMadeCubeAtlasLayout(tileSize: number): StarMadeCubeAtlasLayout;
export declare function tileIdToStarMadeLayer(tileId: number, layout: StarMadeCubeAtlasLayout): StarMadeCubeTextureLayer;
export declare function tileIdToStarMadeLocalTile(tileId: number, layout: StarMadeCubeAtlasLayout): number;
//# sourceMappingURL=atlas.d.ts.map