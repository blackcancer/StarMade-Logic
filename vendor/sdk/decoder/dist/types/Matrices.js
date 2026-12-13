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
export class Matrix3f {
    m00;
    m01;
    m02;
    m10;
    m11;
    m12;
    m20;
    m21;
    m22;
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
    constructor(m00 = 0, m01 = 0, m02 = 0, m10 = 0, m11 = 0, m12 = 0, m20 = 0, m21 = 0, m22 = 0) {
        this.m00 = m00;
        this.m01 = m01;
        this.m02 = m02;
        this.m10 = m10;
        this.m11 = m11;
        this.m12 = m12;
        this.m20 = m20;
        this.m21 = m21;
        this.m22 = m22;
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() {
        const f = (n) => n.toFixed(4).padStart(9);
        return `Matrix3f:\n[${f(this.m00)} ${f(this.m01)} ${f(this.m02)}]\n` +
            `[${f(this.m10)} ${f(this.m11)} ${f(this.m12)}]\n` +
            `[${f(this.m20)} ${f(this.m21)} ${f(this.m22)}]`;
    }
}
/**
 * Matrix4f — matrice 4×4 float32, row-major.
 * Wire order: m00..m03, m10..m13, m20..m23, m30..m33
 */
export class Matrix4f {
    m00;
    m01;
    m02;
    m03;
    m10;
    m11;
    m12;
    m13;
    m20;
    m21;
    m22;
    m23;
    m30;
    m31;
    m32;
    m33;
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
    constructor(m00 = 0, m01 = 0, m02 = 0, m03 = 0, m10 = 0, m11 = 0, m12 = 0, m13 = 0, m20 = 0, m21 = 0, m22 = 0, m23 = 0, m30 = 0, m31 = 0, m32 = 0, m33 = 0) {
        this.m00 = m00;
        this.m01 = m01;
        this.m02 = m02;
        this.m03 = m03;
        this.m10 = m10;
        this.m11 = m11;
        this.m12 = m12;
        this.m13 = m13;
        this.m20 = m20;
        this.m21 = m21;
        this.m22 = m22;
        this.m23 = m23;
        this.m30 = m30;
        this.m31 = m31;
        this.m32 = m32;
        this.m33 = m33;
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() {
        const f = (n) => n.toFixed(4).padStart(9);
        return `Matrix4f:\n` +
            `[${f(this.m00)} ${f(this.m01)} ${f(this.m02)} ${f(this.m03)}]\n` +
            `[${f(this.m10)} ${f(this.m11)} ${f(this.m12)} ${f(this.m13)}]\n` +
            `[${f(this.m20)} ${f(this.m21)} ${f(this.m22)} ${f(this.m23)}]\n` +
            `[${f(this.m30)} ${f(this.m31)} ${f(this.m32)} ${f(this.m33)}]`;
    }
}
