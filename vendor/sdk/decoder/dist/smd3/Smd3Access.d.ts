import type { Smd3StreamOptions, Smd3StreamSegment } from './Smd3Stream.js';
/** Stable, immutable revision addressable by byte range for the duration of a read. */
export interface RandomAccessSource {
    /** Length in bytes of the fixed revision represented by this source. */
    readonly size: number;
    /**
     * Returns exactly the requested bytes or rejects. Requests never exceed size.
     * @param offset - File-relative byte offset.
     * @param length - Requested byte count.
     * @param signal - Optional cancellation signal, forwarded to the adapter.
     */
    readAt(offset: number, length: number, signal?: AbortSignal): Promise<Uint8Array>;
}
/** Checks cancellation and exact range length at the adapter boundary. */
export declare function readSmd3Range(source: RandomAccessSource, offset: number, length: number, signal?: AbortSignal): Promise<Buffer>;
/**
 * Opens only the table and selected record.
 * @param source - Adapter for one fixed region revision.
 * @param slot - Zero-based slot in the 4,096-entry region table.
 * @param options - Resource limits, record options and cancellation signal.
 * @returns A compact segment with detached block words, or null for an empty slot.
 * @throws {Error} On cancellation, an incomplete adapter read, invalid data or exceeded limits.
 */
export declare function readSmd3SegmentAt(source: RandomAccessSource, slot: number, options?: Smd3StreamOptions): Promise<Smd3StreamSegment | null>;
