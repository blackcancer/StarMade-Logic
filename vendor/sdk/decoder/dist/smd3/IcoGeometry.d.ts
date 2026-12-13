/** One single-precision plane normal. */
export interface IcoNormal {
    readonly x: number;
    readonly y: number;
    readonly z: number;
}
/** The three normals defining a side of the game's icosahedral planet. */
export type IcoSideNormals = readonly [IcoNormal, IcoNormal, IcoNormal];
/**
 * Reads the first nine big-endian floats of the game's IcoVectors.bin.
 * @param data - Complete file bytes, or its first 36 bytes.
 * @returns Three validated normals, rounded to single precision.
 * @throws {DecodeError} For truncated, non-finite, or zero normals.
 * @example
 * const normals = readIcoSideNormals(fs.readFileSync('data/IcoVectors.bin'));
 * const file = parseSmd3(bytes, { sideNormals: normals });
 */
export declare function readIcoSideNormals(data: Buffer | Uint8Array): IcoSideNormals;
/**
 * Validates and snapshots the normals supplied by a caller.
 * @param normals - Exactly three finite, non-zero plane normals.
 * @returns A defensive single-precision copy.
 * @throws {DecodeError} For an invalid normal set.
 */
export declare function normalizeIcoSideNormals(normals: IcoSideNormals): IcoSideNormals;
/**
 * Tests a block center using the same float ordering as Java.
 * @param x - Segment-local block coordinate minus 16 plus segment position.
 * @param y - Segment-local block coordinate minus 16 plus segment position.
 * @param z - Segment-local block coordinate minus 16 plus segment position.
 * @param normals - Validated normals from the game installation.
 * @returns True only when all three plane dot products are strictly positive.
 */
export declare function isPointInIcoSide(x: number, y: number, z: number, normals: IcoSideNormals): boolean;
