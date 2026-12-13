import { type FormatLimits } from '../core/FormatLimits.js';
/** One persisted mod-name, block-name and signed-short ID record. */
export interface NamespacedBlockMapping {
    modName: string;
    blockName: string;
    id: number;
}
/** Compression controls encoding; byte and entry limits remain caller policies. */
export interface ModMappingOptions extends FormatLimits {
    compression?: 'none' | 'zlib';
}
/** Immutable bidirectional namespaced block index; no block placement/rendering policy is applied. */
export declare class BlueprintModMappings {
    private readonly byId;
    private readonly byName;
    private readonly limits;
    readonly compression: 'none' | 'zlib';
    /** Validates reversible identities and snapshots caller-owned mapping records. */
    constructor(mappings?: readonly NamespacedBlockMapping[], options?: ModMappingOptions);
    /** Reads actual SMBMM text, including bounded legacy zlib streams. */
    static fromBuffer(input: Uint8Array, options?: FormatLimits): BlueprintModMappings;
    /** Detached mappings in file order. */
    get mappings(): NamespacedBlockMapping[];
    /** Number of mappings. */
    get size(): number;
    /** Constant-time lookup of a namespace by its stored ID. */
    get(id: number): NamespacedBlockMapping | undefined;
    /** Constant-time lookup using the exact two namespace components. */
    idOf(modName: string, blockName: string): number | undefined;
    /** Replaces a namespace's ID or adds it; conflicting IDs fail atomically. */
    withMapping(entry: NamespacedBlockMapping): BlueprintModMappings;
    /** Removes one stored ID while preserving unrelated namespaces. */
    withoutId(id: number): BlueprintModMappings;
    /** Resolves an explicit source-to-target ID translation; missing namespaces fail instead of guessing. */
    translationTo(target: BlueprintModMappings): ReadonlyMap<number, number>;
    /** Writes current data, retaining original compression bytes for unchanged/reverted records. */
    toBuffer(): Buffer;
    /** Detached namespace/ID JSON; the original binary envelope stays private. */
    toJSON(): {
        mappings: NamespacedBlockMapping[];
        compression: 'none' | 'zlib';
    };
    /** Canonical serializer enforces the uncompressed byte budget before compression. */
    private encode;
    /** Validates the actual separator-delimited namespace without imposing naming policy. */
    private static key;
}
