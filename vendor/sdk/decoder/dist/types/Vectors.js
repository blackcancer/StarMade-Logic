/**
 * @fileoverview Vectors
 *
 * Defines shared math and geometry types used across the StarMade decoder.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/** Vector3b — 3 composantes int8 (x, y, z) */
export class Vector3b {
    x;
    y;
    z;
    /**
     * Creates a Vector3b instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     */
    constructor(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() { return `Vector3b(${this.x}, ${this.y}, ${this.z})`; }
}
/** Vector3i — 3 composantes int32 (x, y, z) */
export class Vector3i {
    x;
    y;
    z;
    /**
     * Creates a Vector3i instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     */
    constructor(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() { return `Vector3i(${this.x}, ${this.y}, ${this.z})`; }
}
/** Vector3f — 3 composantes float32 (x, y, z) */
export class Vector3f {
    x;
    y;
    z;
    /**
     * Creates a Vector3f instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     */
    constructor(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() { return `Vector3f(${this.x}, ${this.y}, ${this.z})`; }
}
/** Vector4f — 4 composantes float32 (x, y, z, w) */
export class Vector4f {
    x;
    y;
    z;
    w;
    /**
     * Creates a Vector4f instance.
     *
     * @param x - Input value for the constructor operation.
     * @param y - Input value for the constructor operation.
     * @param z - Input value for the constructor operation.
     * @param w - Input value for the constructor operation.
     */
    constructor(x, y, z, w) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.w = w;
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() { return `Vector4f(${this.x}, ${this.y}, ${this.z}, ${this.w})`; }
}
