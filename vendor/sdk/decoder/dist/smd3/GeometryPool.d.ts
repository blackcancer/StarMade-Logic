import type { decodeSmd3RecordWords, Smd3ParseOptions } from './Smd3Parser.js';
/** Decoded record prior to attaching the owning table slot. */
type Grid = ReturnType<typeof decodeSmd3RecordWords>;
/** One stream at a time. Workers are started lazily and retained until close(). */
export declare class GeometryPool {
    readonly size: number;
    private readonly execArgv;
    private readonly threads;
    private busy;
    private closed;
    /** Sets the maximum parallel decoders (1–32) and optional Node worker arguments. */
    constructor(size: number, execArgv?: string[]);
    /** Reserves all lanes until the stream drains or returns. */
    acquire(): void;
    /** Releases a drained stream. */
    release(): void;
    /** Consumes an exclusively owned input buffer on an idle lane. */
    decode(lane: number, bytes: ArrayBuffer, options: Smd3ParseOptions): Promise<Grid>;
    /** Terminates all workers, rejecting outstanding requests. */
    close(): Promise<void>;
}
export {};
