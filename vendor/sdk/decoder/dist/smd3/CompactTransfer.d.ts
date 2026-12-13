/** Encodes up to eight opaque binary frames, keeping metadata and payload bytes exact. */
export declare function encodeCompactBatch(frames: readonly Uint8Array[]): Buffer;
/** Checks one complete batch and returns detached views of its exact original frames. */
export declare function decodeCompactBatch(input: Uint8Array): Buffer[];
/** Groups an async stream into bounded gzip messages with backpressure and cancellation. */
export declare function streamCompactBatches(source: AsyncIterable<Uint8Array>, signal?: AbortSignal): AsyncGenerator<Buffer>;
/** A compact segment wire frame, independent of renderer objects. */
export interface CompactSegmentFrame {
    readonly slot: number;
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly version: number;
    readonly lastChanged: bigint;
    readonly words: Uint32Array;
}
/** Encodes compact words directly with their segment identity and original metadata. */
export declare function encodeCompactSegment(segment: CompactSegmentFrame): Buffer;
/** Parses a complete segment frame and returns detached compact numeric words. */
export declare function decodeCompactSegment(input: Uint8Array): CompactSegmentFrame;
