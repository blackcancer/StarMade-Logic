/**
 * @fileoverview Vectors
 *
 * Defines shared math and geometry types used across the StarMade decoder.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/** Vector3b — 3 composantes int8 (x, y, z) */
export declare class Vector3b {
    x: number;
    y: number;
    z: number;
    /**
     * Creates a Vector3b instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     */
    constructor(x: number, y: number, z: number);
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
/** Vector3i — 3 composantes int32 (x, y, z) */
export declare class Vector3i {
    x: number;
    y: number;
    z: number;
    /**
     * Creates a Vector3i instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     */
    constructor(x: number, y: number, z: number);
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
/** Vector3f — 3 composantes float32 (x, y, z) */
export declare class Vector3f {
    x: number;
    y: number;
    z: number;
    /**
     * Creates a Vector3f instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     */
    constructor(x: number, y: number, z: number);
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
/** Vector4f — 4 composantes float32 (x, y, z, w) */
export declare class Vector4f {
    x: number;
    y: number;
    z: number;
    w: number;
    /**
     * Creates a Vector4f instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     * @param w - Input value for the constructor operation.
     */
    constructor(x: number, y: number, z: number, w: number);
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
