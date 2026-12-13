/**
 * @fileoverview Buffer Writer
 *
 * Provides low-level binary, tag, and serialization primitives used by StarMade file parsers and writers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Represents the BufferWriter model used by core binary tag parsing and serialization.
 */
export declare class BufferWriter {
    private readonly maxCapacity;
    private buf;
    private _pos;
    /**
     * Creates a BufferWriter instance.
     *
     * @param initialCapacity - Input value for the constructor operation.
     */
    constructor(initialCapacity?: number, maxCapacity?: number);
    /**
     * Handles the position operation used by core binary tag parsing and serialization.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get position(): number;
    /**
     * Writes Int8 to the StarMade binary representation.
     *
     * @param v - Input value for the writeInt8 operation.
     */
    writeInt8(v: number): void;
    /**
     * Writes UInt8 to the StarMade binary representation.
     *
     * @param v - Input value for the writeUInt8 operation.
     */
    writeUInt8(v: number): void;
    /**
     * Writes Int16BE to the StarMade binary representation.
     *
     * @param v - Input value for the writeInt16BE operation.
     */
    writeInt16BE(v: number): void;
    /**
     * Writes UInt16BE to the StarMade binary representation.
     *
     * @param v - Input value for the writeUInt16BE operation.
     */
    writeUInt16BE(v: number): void;
    /**
     * Writes Int32BE to the StarMade binary representation.
     *
     * @param v - Input value for the writeInt32BE operation.
     */
    writeInt32BE(v: number): void;
    /**
     * Writes UInt32BE to the StarMade binary representation.
     *
     * @param v - Input value for the writeUInt32BE operation.
     */
    writeUInt32BE(v: number): void;
    /**
     * Writes Int64BE to the StarMade binary representation.
     *
     * @param v - Input value for the writeInt64BE operation.
     */
    writeInt64BE(v: bigint): void;
    /**
     * Writes Float32BE to the StarMade binary representation.
     *
     * @param v - Input value for the writeFloat32BE operation.
     */
    writeFloat32BE(v: number): void;
    /**
     * Writes Float64BE to the StarMade binary representation.
     *
     * @param v - Input value for the writeFloat64BE operation.
     */
    writeFloat64BE(v: number): void;
    /**
     * Writes Bytes to the StarMade binary representation.
     *
     * @param data - Input value for the writeBytes operation.
     */
    writeBytes(data: Uint8Array | Buffer): void;
    /**
     * Writes Java Modified UTF-8 for save files and network messages.
     * @param s - UTF-16 string to encode, including unpaired surrogates.
     * @throws {RangeError} If the encoded string exceeds 65,535 bytes.
     */
    writeJavaUTF(s: string): void;
    /**
     * DataOutputStream.writeUTF() — Java Modified UTF-8 variant used by the
     * StarMade save files and network protocol.
     *
     * Differences from standard UTF-8:
     *   • NUL (U+0000) → 2 bytes: C0 80.
     *   • U+0001..U+007F → 1 byte (standard ASCII).
     *   • U+0080..U+07FF → 2 bytes (standard).
     *   • U+0800..U+FFFF → 3 bytes (standard, includes surrogates).
     *   • Supplementary chars (U+10000+): each surrogate half encoded
     *     independently as a 3-byte sequence — identical to Java behaviour.
     *
     * Wire shape: uint16 encoded-byte-count, then that many bytes.
     */
    writeJavaModifiedUTF(s: string): void;
    /** Returns the written buffer as a trimmed copy. */
    toBuffer(): Buffer;
    /**
     * Handles the ensure operation used by core binary tag parsing and serialization.
     *
     * @param n - Input value for the _ensure operation.
     */
    private _ensure;
}
