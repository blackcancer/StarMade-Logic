/**
 * Decodes one raw LZ4 block to an exact, prevalidated output size.
 * @param input - Complete compressed block, with no frame header or padding.
 * @param expectedSize - Exact output size, at most 131,072 bytes.
 * @returns A new decompressed buffer.
 * @throws {DecodeError} For invalid lengths, offsets, truncation or trailing data.
 */
export declare function decodeLz4Block(input: Buffer, expectedSize: number): Buffer;
/**
 * Compresses a segment-sized buffer into a portable raw LZ4 block.
 * @param input - Uncompressed block data, at most 131,072 bytes.
 * @returns A new compressed block. Compression may increase size.
 * @throws {DecodeError} If the input exceeds the codec's fixed budget.
 * @remarks The enclosing SMD3 writer must enforce its separate sector capacity.
 */
export declare function encodeLz4Block(input: Buffer): Buffer;
