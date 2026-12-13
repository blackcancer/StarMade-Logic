import { BufferGeometry } from "three";
import { type AtlasGrid, type StarMadeCubeAtlasLayout } from "../starmade/atlas.js";
import type { BlockDefinition, BlockFaceTextures } from "../starmade/blockConfig.js";
export interface CubeGeometryOptions {
    readonly size?: number;
    readonly atlas?: AtlasGrid;
    readonly starMadeAtlasLayout?: StarMadeCubeAtlasLayout;
    readonly textures?: BlockFaceTextures;
    readonly block?: BlockDefinition;
}
export declare function createBlockCubeGeometry(options?: CubeGeometryOptions): BufferGeometry;
//# sourceMappingURL=cube.d.ts.map