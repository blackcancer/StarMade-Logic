import { type PackedInspectionEvent, type StarMadeInspectionStreamEvent } from './streaming.js';
/** Framing v1: uint32 LE JSON length, uint32 LE word length, UTF-8 metadata, then uint32 LE words. */
export declare function encodeStarMadeInspectionFrame(event: StarMadeInspectionStreamEvent | PackedInspectionEvent): Uint8Array;
/** Consume bounded frames with backpressure. Missing/truncated completion is always an error. */
export declare function readStarMadePackedInspectionStream(source: AsyncIterable<Uint8Array>, signal?: AbortSignal): AsyncGenerator<PackedInspectionEvent>;
export declare function readStarMadeInspectionStream(source: AsyncIterable<Uint8Array>, signal?: AbortSignal): AsyncGenerator<StarMadeInspectionStreamEvent, any, any>;
//# sourceMappingURL=streamTransport.d.ts.map