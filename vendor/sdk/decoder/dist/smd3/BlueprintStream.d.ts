import { BlueprintReadContext } from './BlueprintReadContext.js';
import type { BlueprintParseOptions } from './BlueprintReadContext.js';
import type { BlueprintHeader } from './SmentParser.js';
import type { BlueprintChildOffset, BlueprintMeta } from './SmbpmParser.js';
import type { BlueprintLogic } from './SmbplParser.js';
import type { SmbmmFile } from './SmbmmParser.js';
import type { Smd3StreamOptions, Smd3StreamSegment, StreamEnd } from './Smd3Stream.js';
/** Internal shared budget for manifest-driven geometry. */
export declare const geometryContext: unique symbol;
/** Resource limits and cancellation for folder or archive streaming. */
export interface BlueprintStreamOptions extends BlueprintParseOptions {
    [geometryContext]?: BlueprintReadContext;
    signal?: AbortSignal;
    /** Per-region SMD3 decoding and slot limits. */
    segmentOptions?: Smd3StreamOptions;
    /** Maximum bytes allocated for one header/metadata/logic resource, default 8 MiB. */
    maxMetadataBytes?: number;
    /** Maximum ZIP central-directory bytes indexed for a .sment, default 8 MiB. */
    maxCentralDirectoryBytes?: number;
    /** Largest .sment geometry entry kept in memory, default 4 MiB; larger entries spool to disk. */
    maxBufferedEntryBytes?: number;
    /** Emit entity metadata and resource names without reading any region payloads. */
    metadataOnly?: boolean;
}
/** One blueprint entity; children reference its path as their parentPath. */
export interface BlueprintStreamEntity {
    readonly kind: 'entity';
    readonly path: string;
    readonly parentPath: string | null;
    readonly name: string;
    readonly offset: BlueprintChildOffset;
    readonly worldOffset: BlueprintChildOffset;
    readonly header: BlueprintHeader | null;
    readonly meta: BlueprintMeta | null;
    readonly logic: BlueprintLogic | null;
    readonly modMappings: SmbmmFile | null;
    /** Direct resource paths, provided by metadata-only streams. */
    readonly resources?: readonly string[];
}
/** One compact segment linked to its owning entity and source region. */
export interface BlueprintStreamSegment extends Smd3StreamSegment {
    readonly entityPath: string;
    readonly regionPath: string;
}
/** Terminal blueprint outcome with count and all recovery diagnostics. */
export interface BlueprintStreamEnd extends StreamEnd {
    readonly entities: number;
}
/** Events consumed by StarMade-3D in yield order. */
export type BlueprintStreamEvent = BlueprintStreamEntity | BlueprintStreamSegment | BlueprintStreamEnd;
/** Streams one folder blueprint, yielding entity metadata before its segments. */
export declare function streamBlueprintFolder(folderPath: string, options?: BlueprintStreamOptions): AsyncGenerator<BlueprintStreamEvent>;
