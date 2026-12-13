import { BufferGeometry, DataTexture } from "three";
import { type StarMadeSurfaceLightSampler, type StarMadeBlockLightVolume, type StarMadeGridPoint3 } from "../starmade/blockLighting.js";
export interface StarMadeBlockLightGeometryOptions {
    /**
     * The block-light volume to sample from.
     */
    readonly volume: StarMadeBlockLightVolume;
    /**
     * World-space offset added to block positions when mapping to the volume grid.
     * [shiftX, shiftY, shiftZ] such that volumePosition = worldPosition + shift.
     */
    readonly volumeShift: readonly [number, number, number];
    /**
     * Multiplier applied to the raw light channel value after StarMade normalization.
     * Use > 1 to boost weak light propagation. Default 1.
     */
    readonly castBoost?: number;
    /**
     * Minimum sun occlusion floor for vertex/face occlusion channel.
     * Prevents fully-dark faces even with zero block-light. Default 0.
     */
    readonly occlusionFloor?: number;
    /** Direct light at vertices of recessed and angled faces. */
    readonly surfaceLight?: StarMadeSurfaceLightSampler;
    /** Clear baked vertex RGB where a separate face atlas provides local light. */
    readonly faceLightAtlas?: boolean;
}
/** Bake the local contribution inside each face without changing the solid mesh. */
export declare function bakeStarMadeFaceLighting(geometry: BufferGeometry, worldOffset: StarMadeGridPoint3, options: Pick<StarMadeBlockLightGeometryOptions, "volume" | "volumeShift"> & {
    readonly sample: NonNullable<StarMadeBlockLightGeometryOptions["surfaceLight"]>;
    readonly refine?: (grid: StarMadeGridPoint3) => boolean;
}): DataTexture;
export interface StarMadeBlockLightGeometryResult {
    /** Number of faces updated. */
    readonly faceCount: number;
    /** Number of vertices updated. */
    readonly vertexCount: number;
}
/**
 * Applies StarMade block-light data from a computed volume to an encoded cube geometry.
 *
 * Reads the geometry's encoded vertex attribute (starMadeVertex / ivert), samples
 * the block-light volume for each face, and re-encodes the rgb light channels and
 * occlusion channel per vertex using StarMade-Open's encoding scheme.
 *
 * The geometry must have been produced by createStarMadeEncodedCubeGeometry() and
 * carry userData.starMadeFaceSourceSides / userData.starMadeShapeFaces metadata.
 *
 * @param geometry  The BufferGeometry to update in-place.
 * @param worldOffset  World position of encoded local block [0,0,0], normally
 *                    segment origin minus 16 plus the entity translation.
 * @param options  Light volume + encoding parameters.
 * @returns Counts of updated faces and vertices.
 */
export declare function applyStarMadeBlockLightToEncodedCubeGeometry(geometry: BufferGeometry, worldOffset: readonly [number, number, number], options: StarMadeBlockLightGeometryOptions): StarMadeBlockLightGeometryResult;
//# sourceMappingURL=blockLightGeometry.d.ts.map