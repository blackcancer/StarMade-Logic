import { type BlueprintStreamEnd, type BlueprintStreamEntity, type BlueprintStreamOptions } from './BlueprintStream.js';
import { type Smd3StreamEvent } from './Smd3Stream.js';
/** Source kind is explicit for paths with unconventional names. */
export interface BlueprintManifestOptions extends BlueprintStreamOptions {
    format?: 'folder' | 'sment';
}
/** Catalogue of entity metadata and source resources with an explicit outcome. */
export interface BlueprintManifest {
    /** Entities in traversal order with full paths and parent references. */
    readonly entities: readonly BlueprintStreamEntity[];
    /** Completion of the metadata scan, before any geometry reads. */
    readonly end: BlueprintStreamEnd;
    /**
     * Reads a listed SMD3 region on demand, with an independent terminal status.
     * @param resource - Exact region path from the manifest.
     * @param signal - Overrides the manifest's cancellation signal for this read.
     * @throws {DecodeError} If the requested region was not listed.
     */
    streamRegion(resource: string, signal?: AbortSignal): AsyncGenerator<Smd3StreamEvent>;
}
/**
 * Scans metadata and resource names without inflating or decoding geometry.
 * @param filename - Blueprint folder or .sment archive path.
 * @param options - Traversal budgets, optional source kind, factories and cancellation.
 * @returns A manifest whose terminal event describes the metadata scan.
 */
export declare function inspectBlueprint(filename: string, options?: BlueprintManifestOptions): Promise<BlueprintManifest>;
