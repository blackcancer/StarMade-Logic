import type { BlueprintParseOptions } from './BlueprintReadContext.js';
/** Lossless archive carrier; resource inspection never exposes mutable internal bytes. */
export declare class BlueprintZip {
    private readonly original;
    private readonly options;
    private readonly records;
    private readonly directoryOffset;
    private readonly directoryEnd;
    private readonly end;
    /**
     * Validates every entry, including unknown resources, before retaining a snapshot.
     * @param data - Complete ZIP32 archive with stored or deflated entries.
     * @param options - Aggregate input, entry-count and decoded-byte limits.
     * @throws {DecodeError} For malformed, unsupported, overlapping or oversized data.
     */
    constructor(data: Buffer | Uint8Array, options?: BlueprintParseOptions);
    /**
     * Returns detached snapshots of every file and explicit directory entry.
     * @returns Resource map in the original central-directory order.
     */
    getEntries(): Map<string, Buffer | null>;
    /**
     * Serializes edits while retaining untouched compressed records and ZIP metadata.
     * @param entries - Complete desired resource inventory; omissions remove entries.
     * @param maxOutputBytes - Output limit, defaulting to the archive input limit.
     * @returns Detached ZIP bytes; unchanged inventories reproduce the original exactly.
     * @throws {DecodeError} For invalid edits, output limits or opaque directory trailers.
     */
    toBuffer(entries: ReadonlyMap<string, Buffer | null>, maxOutputBytes?: number): Buffer;
    /**
     * Checks central/local agreement, descriptor boundaries, decompressed size and CRC.
     * @param central - Exactly one central directory record.
     * @param context - Shared limits charged before decompression.
     * @returns Validated local record and detached decoded payload.
     */
    private readRecord;
}
/**
 * Builds a deterministic new ZIP from a complete resource map.
 * @param entries - File buffers and null-valued explicit directory paths.
 * @param options - Input/output and aggregate resource limits.
 * @returns ZIP32 bytes with stable ordering, timestamps and compression settings.
 */
export declare function createBlueprintZip(entries: ReadonlyMap<string, Buffer | null>, options?: BlueprintParseOptions): Buffer;
