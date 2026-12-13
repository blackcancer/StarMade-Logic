import type { Smd3File, Smd3ParseOptions } from './Smd3Parser.js';
/**
 * Owns original region bytes and an independently mutable decoded model.
 *
 * Removing a segment clears its table size but retains its allocated sector,
 * as SegmentHeader.writeEmptyDirectly does. Moving uses removal plus insertion
 * in the destination cell. New allocations follow all original sectors and
 * reserved offsets; holes and trailing bytes retain their original offsets.
 * A changed record may overwrite padding it grows into, but all bytes outside
 * that record and its table entry remain untouched. Counters are derived and
 * never override block contents. Every call starts from the original snapshot,
 * so reverting edits recovers the exact original bytes.
 */
export declare class Smd3Document {
    readonly file: Smd3File;
    private readonly original;
    private readonly records;
    private readonly maxBytes;
    private readonly maxBlocks;
    private readonly nextOffset;
    private readonly region;
    /**
     * Copies and strictly qualifies an existing region for safe document edits.
     * @param data - Original bytes; later caller changes do not affect this document.
     * @param options - Parser limits/context, also applied to output size and blocks.
     * @throws {DecodeError} For invalid input, ambiguous layout, or partial recovery.
     */
    constructor(data: Buffer | Uint8Array, options?: Smd3ParseOptions);
    /**
     * Serializes edits while retaining every untouched record and original byte.
     * @param file - Replacement model, or the document's mutable model by default.
     * @returns Detached bytes; neither original bytes nor model metadata are changed.
     * @throws {DecodeError} For incomplete results, invalid edits, or exhausted limits.
     */
    toBuffer(file?: Smd3File): Buffer;
}
