import { decodeSmd3RecordWords } from './Smd3Parser.js';
import type { Smd3ParseOptions } from './Smd3Parser.js';
import type { Smd3Lz4Codec } from './NativeLz4.js';
/** One detached compact segment and its original region slot. */
export type CompactSmd3Segment = ReturnType<typeof decodeSmd3RecordWords> & {
    readonly slot: number;
};
/** Strict reader settings and optional native batch codec. */
export interface CompactSmd3Options extends Omit<Smd3ParseOptions, 'mode'> {
    codec?: Smd3Lz4Codec;
    batchSize?: number;
}
/** Edits existing SMD3 cells without materializing BlockData arrays. */
export declare class CompactSmd3Document {
    private readonly original;
    private readonly entries;
    private readonly edits;
    private readonly batchSize;
    private readonly maxBytes;
    private readonly codec?;
    private encodedRevision?;
    /** Strictly decodes a bounded region, using native batches for ordinary v7 LZ4 records when selected. */
    constructor(input: Uint8Array, options?: CompactSmd3Options);
    /** Returns a detached segment, reflecting any staged word replacement. */
    segment(slot: number): CompactSmd3Segment;
    /** Yields detached segments in region-table order. */
    segments(): Generator<CompactSmd3Segment>;
    /** Stages a detached replacement; restoring the original words cancels the edit. */
    replaceWords(slot: number, words: Uint32Array): void;
    /** Publishes only changed records, using v7 LZ4 and retaining every untouched byte. */
    toBuffer(): Buffer;
    /** Rejects edits that refer to unused or absent cells. */
    private requireSlot;
}
