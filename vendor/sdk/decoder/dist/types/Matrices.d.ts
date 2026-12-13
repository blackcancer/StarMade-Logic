/**
 * @fileoverview Matrices
 *
 * Defines shared math and geometry types used across the StarMade decoder.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Matrix3f — matrice 3×3 float32, row-major.
 * Wire order: m00 m01 m02 m10 m11 m12 m20 m21 m22
 */
export declare class Matrix3f {
    m00: number;
    m01: number;
    m02: number;
    m10: number;
    m11: number;
    m12: number;
    m20: number;
    m21: number;
    m22: number;
    /**
     * Creates a Matrix3f instance.
     *
     * @param m00 - Input value for the constructor operation.
     * @param m01 - Input value for the constructor operation.
     * @param m02 - Input value for the constructor operation.
     * @param m10 - Input value for the constructor operation.
     * @param m11 - Input value for the constructor operation.
     * @param m12 - Input value for the constructor operation.
     * @param m20 - Input value for the constructor operation.
     * @param m21 - Input value for the constructor operation.
     * @param m22 - Input value for the constructor operation.
     */
    constructor(m00?: number, m01?: number, m02?: number, m10?: number, m11?: number, m12?: number, m20?: number, m21?: number, m22?: number);
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
/**
 * Matrix4f — matrice 4×4 float32, row-major.
 * Wire order: m00..m03, m10..m13, m20..m23, m30..m33
 */
export declare class Matrix4f {
    m00: number;
    m01: number;
    m02: number;
    m03: number;
    m10: number;
    m11: number;
    m12: number;
    m13: number;
    m20: number;
    m21: number;
    m22: number;
    m23: number;
    m30: number;
    m31: number;
    m32: number;
    m33: number;
    /**
     * Creates a Matrix4f instance.
     *
     * @param m00 - Input value for the constructor operation.
     * @param m01 - Input value for the constructor operation.
     * @param m02 - Input value for the constructor operation.
     * @param m03 - Input value for the constructor operation.
     * @param m10 - Input value for the constructor operation.
     * @param m11 - Input value for the constructor operation.
     * @param m12 - Input value for the constructor operation.
     * @param m13 - Input value for the constructor operation.
     * @param m20 - Input value for the constructor operation.
     * @param m21 - Input value for the constructor operation.
     * @param m22 - Input value for the constructor operation.
     * @param m23 - Input value for the constructor operation.
     * @param m30 - Input value for the constructor operation.
     * @param m31 - Input value for the constructor operation.
     * @param m32 - Input value for the constructor operation.
     * @param m33 - Input value for the constructor operation.
     */
    constructor(m00?: number, m01?: number, m02?: number, m03?: number, m10?: number, m11?: number, m12?: number, m13?: number, m20?: number, m21?: number, m22?: number, m23?: number, m30?: number, m31?: number, m32?: number, m33?: number);
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
