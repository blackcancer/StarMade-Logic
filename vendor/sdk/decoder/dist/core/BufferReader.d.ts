/** Shared limits for collections nested inside opaque SERIALIZABLE payloads. */
export interface CollectionReadBudget {
    maxListLength: number;
    nodesLeft: number;
}
/** Transactional big-endian primitive and Java-string reader with bounded collections. */
export declare class BufferReader {
    private readonly buf;
    private _offset;
    private collectionBudget?;
    /** @param buf Backing bytes; callers must not mutate them while reading. */
    private constructor();
    /**
     * Creates a reader. Buffers are borrowed; other byte arrays are copied.
     * @param data Input bytes.
     * @returns A reader positioned at byte zero.
     */
    static from(data: Buffer | Uint8Array): BufferReader;
    /**
     * Copies an absolute byte range without changing the cursor.
     * @param start Inclusive byte offset.
     * @param end Exclusive byte offset.
     * @returns Independent snapshot bytes.
     * @throws {RangeError} If the range is invalid.
     */
    snapshot(start: number, end: number): Uint8Array;
    /** Borrowed backing buffer. Do not mutate it while this reader is in use. */
    get rawBuffer(): Buffer;
    /** Current byte offset. */
    get offset(): number;
    /** @returns Whether every byte has been consumed. */
    isEOF(): boolean;
    /** @returns Unconsumed byte count. */
    remaining(): number;
    /** @returns A signed byte. @throws {RangeError} On underflow. */
    readInt8(): number;
    /** @returns An unsigned byte. @throws {RangeError} On underflow. */
    readUInt8(): number;
    /** @returns A signed big-endian 16-bit integer. @throws {RangeError} On underflow. */
    readInt16BE(): number;
    /** @returns An unsigned big-endian 16-bit integer. @throws {RangeError} On underflow. */
    readUInt16BE(): number;
    /** @returns A signed big-endian 32-bit integer. @throws {RangeError} On underflow. */
    readInt32BE(): number;
    /** @returns An unsigned big-endian 32-bit integer. @throws {RangeError} On underflow. */
    readUInt32BE(): number;
    /** @returns A signed big-endian 64-bit integer without precision loss. @throws {RangeError} On underflow. */
    readInt64BE(): bigint;
    /** @returns An IEEE-754 single-precision value. @throws {RangeError} On underflow. */
    readFloat32BE(): number;
    /** @returns An IEEE-754 double-precision value. @throws {RangeError} On underflow. */
    readFloat64BE(): number;
    /**
     * @param n Nonnegative integral byte count.
     * @returns An independent copy of the next bytes.
     * @throws {RangeError} For an invalid count or underflow.
     */
    readBytes(n: number): Uint8Array;
    /**
     * Reads Java Modified UTF-8, including NUL and UTF-16 surrogate code units.
     * @returns The decoded Java string.
     * @throws {Error} For an invalid sequence or incomplete input.
     * @remarks This is the save-file codec too, not standard UTF-8.
     */
    readJavaUTF(): string;
    /**
     * Reads an unsigned 16-bit byte count followed by Java Modified UTF-8.
     * @returns The decoded UTF-16 string, preserving lone surrogates.
     * @throws {Error} On underflow, invalid lead bytes or invalid continuations.
     * @remarks Matches DataInputStream.readUTF acceptance, including Java's
     * acceptance of a literal zero byte and noncanonical two/three-byte forms.
     */
    readJavaModifiedUTF(): string;
    /**
     * Reads a non-negative int32 collection count with allocation and byte bounds.
     * @param minimumItemBytes - Smallest serialized item size, or zero for variable-size items.
     * @param maximum - Maximum permitted item count; defaults to one million.
     * @returns The validated count.
     * @throws {RangeError} If the count exceeds either bound or is negative.
     */
    readCount(minimumItemBytes?: number, maximum?: number): number;
    /**
     * Applies a shared collection budget while invoking a SERIALIZABLE factory.
     * @param budget - Mutable counters shared by the complete Tag read.
     * @param read - Factory operation to execute within these limits.
     * @returns The factory's result.
     */
    withCollectionBudget<T>(budget: CollectionReadBudget, read: () => T): T;
    /**
     * Validates and charges a count already consumed as part of a legacy header.
     * @param count - Declared number of items.
     * @param minimumItemBytes - Smallest serialized item width.
     * @param maximum - Largest supported count.
     * @param available - Remaining payload bytes, excluding a pending count prefix.
     * @returns The unchanged count, after charging the shared budget.
     * @throws {RangeError} For malformed counts or insufficient bytes.
     * @throws {DecodeError} When the shared collection budget is exhausted.
     */
    validateCollectionCount(count: number, minimumItemBytes?: number, maximum?: number, available?: number): number;
    /**
     * @param n Requested byte count.
     * @throws {RangeError} For invalid lengths or insufficient remaining bytes.
     */
    private _check;
}
