import type { BlueprintStreamOptions } from './BlueprintStream.js';
/** A validated central record sufficient to locate one complete entry. */
export interface ZipStreamEntry {
    readonly name: string;
    readonly directory: boolean;
    readonly method: number;
    readonly crc: number;
    readonly compressedSize: number;
    readonly size: number;
    readonly localOffset: number;
}
/** ZIP32 archive with bounded central index and one-entry-at-a-time extraction. */
export declare class ZipStreamIndex {
    private readonly handle;
    private readonly filename;
    private readonly size;
    private readonly initial;
    private readonly directoryOffset;
    private readonly maxEntryBytes;
    private readonly entriesMap;
    /** Retains one descriptor and its validated index until close(). */
    private constructor();
    /** Opens and validates the ZIP32 central directory without loading the archive. */
    static open(filename: string, options?: BlueprintStreamOptions): Promise<ZipStreamIndex>;
    /** Lists indexed resource paths without inflating entry contents. */
    names(): readonly string[];
    /** Returns one known central record, if present. */
    get(name: string): ZipStreamEntry | undefined;
    /** Inflates one bounded entry, validating local name, size and CRC. */
    read(name: string, maxBytes?: number): Promise<Buffer | null>;
    /** Verifies and yields one ZIP entry in bounded chunks for disk-backed regions. */
    readChunks(entry: ZipStreamEntry, signal?: AbortSignal): AsyncGenerator<Buffer>;
    /** Releases the archive descriptor on completion or iterator cancellation. */
    close(): Promise<void>;
}
