import { type BlueprintStreamEvent, type BlueprintStreamOptions } from './BlueprintStream.js';
import type { GeometryPool } from './GeometryPool.js';
import type { SegmentCache } from './SegmentCache.js';
/** Entity-local grid address. Coordinates are absent for unconventional region filenames. */
export interface GeometryTarget {
    readonly entityPath: string;
    readonly regionPath: string;
    readonly slot?: number;
    readonly origin?: {
        x: number;
        y: number;
        z: number;
    };
}
/** Larger finite scores run first. False discards remaining work for this address. */
export type GeometryPriority = (target: GeometryTarget) => number | false;
/** Mutable spatial policy. Replacing it reorders pending jobs and filters prefetched results. */
export declare class GeometrySelection {
    priority: GeometryPriority;
    /** Creates an initial policy, defaulting to stable source order. */
    constructor(priority?: GeometryPriority);
}
/** Independent budgets for source traversal, decoding and retained cache entries. */
export interface GeometryOptions extends Pick<BlueprintStreamOptions, 'signal' | 'maxBlocks' | 'maxEntryBytes' | 'maxTotalBytes' | 'maxInputBytes' | 'maxEntries' | 'maxDepth' | 'maxEntities' | 'maxTagNodes' | 'maxMetadataBytes' | 'maxCentralDirectoryBytes' | 'tagFactories'> {
    pool?: GeometryPool;
    cache?: SegmentCache;
    selection?: GeometrySelection;
    /** Bytes reserved for active record/word buffers, 512 KiB per lane. */
    workingBytes?: number;
    segmentOptions?: Pick<NonNullable<BlueprintStreamOptions['segmentOptions']>, 'legacyV7ZlibBigEndian' | 'sideNormals' | 'v2Styles'>;
    onProgress?: (progress: {
        segments: number;
        skipped: number;
        pending: number;
    }) => void;
}
/** Streams all metadata before ordered geometry. Partial selections never claim full completion. */
export declare function streamGeometry(source: string, options?: GeometryOptions): AsyncGenerator<BlueprintStreamEvent>;
