import { BufferGeometry } from "three";
import { type StarMadeCubeAtlasLayout } from "../starmade/atlas.js";
import { type BlockDefinition, type BlockFaceTextures } from "../starmade/blockConfig.js";
export interface StarMadeEncodedCubeGeometryOptions {
    readonly starMadeAtlasLayout?: StarMadeCubeAtlasLayout;
    readonly textures?: BlockFaceTextures;
    readonly block?: BlockDefinition;
    readonly orientation?: number;
    readonly slab?: number;
    readonly sideTexturesPointToOrientation?: boolean;
    readonly extendedTexture?: boolean;
    readonly cubePosition?: readonly [number, number, number];
    readonly chunkPosition?: readonly [number, number, number];
    readonly light?: readonly [number, number, number];
    readonly occlusion?: number;
    /** Per-vertex RGB light override (0-indexed write order, 4 per face). Replaces uniform light when provided. */
    readonly vertexLights?: readonly (readonly [number, number, number])[];
    /** Per-vertex sun occlusion override 0..31. Replaces uniform occlusion when provided. */
    readonly vertexOcclusion?: readonly number[];
    readonly overlay?: number;
    readonly normalMode?: number;
    readonly animated?: boolean;
    readonly active?: boolean;
    readonly hitPoints?: number;
    readonly xyScaleManip?: number;
    readonly onlyInBuildMode?: boolean;
    readonly textureTypeOffset?: number | readonly number[];
    readonly visibleSides?: readonly boolean[];
}
export declare const STARMADE_ENCODED_CUBE_VERTEX_ATTRIBUTE = "starMadeVertex";
export declare const STARMADE_ENCODED_CUBE_INTEGER_VERTEX_ATTRIBUTE = "ivert";
/** Animation flag in the packed face word consumed by color and depth shaders. */
export declare const STARMADE_ENCODED_CUBE_ANIMATION_BIT: number;
export declare const STARMADE_DEFAULT_CUBE_TEXTURE_ORIENTATION = 2;
export interface StarMadeEncodedGeometryBuffers {
    readonly positions: number[];
    readonly normals: number[];
    readonly uvs: number[];
    readonly starMadeVertices: number[];
    readonly indices: number[];
    readonly faceSourceSides: number[];
    readonly faceDrawBuckets: number[];
    readonly shapeFaces: StarMadeEncodedCubeShapeFace[];
}
export type StarMadeEncodedCubeShapeVertex = readonly [number, number, number];
export interface StarMadeEncodedCubeShapeFace {
    readonly sourceSide: number;
    readonly lightSide: number;
    readonly drawBucket: number;
    readonly normal: readonly [number, number, number];
    readonly vertices: readonly StarMadeEncodedCubeShapeVertex[];
    readonly surface: boolean;
    readonly fullAxisSide: number | null;
}
export declare function createStarMadeEncodedGeometryBuffers(): StarMadeEncodedGeometryBuffers;
export declare function createStarMadeEncodedGeometryFromBuffers(buffers: StarMadeEncodedGeometryBuffers): BufferGeometry;
export declare function appendStarMadeEncodedCubeGeometryData(buffers: StarMadeEncodedGeometryBuffers, options?: StarMadeEncodedCubeGeometryOptions): void;
export declare function createStarMadeEncodedCubeGeometry(options?: StarMadeEncodedCubeGeometryOptions): BufferGeometry;
export declare function createStarMadeEncodedCubeShapeFaces(options?: Pick<StarMadeEncodedCubeGeometryOptions, "block" | "orientation" | "slab" | "sideTexturesPointToOrientation" | "visibleSides">): readonly StarMadeEncodedCubeShapeFace[];
//# sourceMappingURL=starmadeEncodedCube.d.ts.map