import { type decodeSmd3RecordWords } from './Smd3Parser.js';
/** Private cache directory with a single writer. Zero disables a tier. */
export interface SegmentCacheOptions {
    directory: string;
    memoryBytes: number;
    diskBytes: number;
}
/** Compact record fields reconstructed directly from the validated source header. */
type Grid = ReturnType<typeof decodeSmd3RecordWords>;
/** Reusable cache. Each hit yields a new transferable array independent of cache storage. */
export declare class SegmentCache {
    private readonly memory;
    private readonly disk;
    private readonly ramSlots;
    private readonly diskLimit;
    private used;
    private ready?;
    private writes;
    private readonly directory;
    hits: number;
    misses: number;
    /** Budgets cover resident word bytes and on-disk file lengths respectively. */
    constructor(options: SegmentCacheOptions);
    /** Hashes every source byte, independently of filename, timestamp or sector padding. */
    key(record: Buffer, settings: string): string;
    /** Removes oldest entries before committing a new file. */
    private evict;
    /** Indexes only regular SDK cache files, never following an entry symlink. */
    private init;
    /** Retains a private snapshot in access order. */
    private remember;
    /** Validates the exact size and keyed checksum before exposing any cached words. */
    lookup(key: string, record: Buffer): Promise<Grid | undefined>;
    /** Persists a validated grid atomically before handing its buffer to a consumer. */
    store(key: string, value: Grid): Promise<void>;
}
export {};
