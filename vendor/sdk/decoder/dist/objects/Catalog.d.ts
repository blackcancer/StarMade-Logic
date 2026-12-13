/** @fileoverview Faithful cv0 catalog entries, permissions and per-user ratings with retained Tag envelopes. */
import { Tag } from '../core/Tag.js';
import { type TagReadOptions } from '../core/TagParser.js';
import { type FormatLimits } from '../core/FormatLimits.js';
import { TagModelFile } from '../core/TagModelFile.js';
/** Named persisted entry fields; permission flags are provided by the caller, never inferred from server rules. */
export interface CatalogEntryFields {
    uid: string;
    ownerUID: string;
    price: bigint;
    description: string;
    mass: number;
    blueprintType: string;
    dateCreated: bigint;
    timesSpawned: number;
    classification: number;
    permission: number;
    wavePermissions: readonly Tag[];
}
/** Tag budgets plus collection/output ceilings for one catalog. */
export interface CatalogOptions extends TagReadOptions, FormatLimits {
}
/** Internal construction origin, installed before validating the actual file output. */
interface CatalogSource {
    original: Tag | Catalog;
    document?: TagModelFile;
}
/** Immutable catalog permission record, including fields previously dropped by older SDKs. */
export declare class CatalogEntry implements CatalogEntryFields {
    readonly uid: string;
    readonly ownerUID: string;
    readonly price: bigint;
    readonly description: string;
    readonly mass: number;
    readonly blueprintType: string;
    readonly dateCreated: bigint;
    readonly classification: number;
    readonly permission: number;
    readonly timesSpawned: number;
    private readonly waves;
    private readonly options;
    /** Creates a record; the legacy bigint spawn-count argument is accepted only when exactly representable. */
    constructor(uid: string, ownerUID: string, price: bigint, description: string, mass: number, blueprintType: string, dateCreated: bigint, timesSpawned: number | bigint, classification: number, permission?: number, wavePermissions?: readonly Tag[], options?: TagReadOptions);
    /** Named construction avoids positional fields and requires explicit permission flags. */
    static create(fields: CatalogEntryFields, options?: TagReadOptions): CatalogEntry;
    /** Detached wave Tags retain their complete format-specific contents. */
    get wavePermissions(): Tag[];
    /** @deprecated This value is a spawn count, not a timestamp; use timesSpawned. */
    get timeSpawned(): bigint;
    /** Returns a validated copy preserving the source's unknown fields and names. */
    with(changes: Partial<CatalogEntryFields>): CatalogEntry;
    /** Parses required real wire fields; incomplete or older invented SDK tuples fail explicitly. */
    static fromTag(tag: Tag, options?: TagReadOptions): CatalogEntry;
    /** Writes actual INT permission and INT spawn-count fields, preserving unchanged source variants. */
    toTag(): Tag;
    /** JSON projection retains exact monetary/time values and opaque wave payloads. */
    toJSON(): Omit<CatalogEntryFields, 'price' | 'dateCreated' | 'wavePermissions'> & {
        price: string;
        dateCreated: string;
        wavePermissions: string[];
    };
    /** Current semantic values for exact source-field comparison. */
    private fields;
}
/** Blueprint catalog entries and independent per-blueprint/per-user rating maps. */
export declare class Catalog {
    private readonly values;
    private readonly votes;
    private readonly options;
    private readonly limits;
    /** Snapshots collections and rejects ambiguous identities; rating values retain the signed-byte wire range. */
    constructor(entries?: readonly CatalogEntry[], ratings?: ReadonlyMap<string, ReadonlyMap<string, number>>, options?: CatalogOptions, source?: CatalogSource);
    /** Parses real pv0/r0 sections; unknown root sections and entry extensions are retained. */
    static fromTag(root: Tag, options?: CatalogOptions): Catalog;
    /** Parses sections before attaching their snapshot and optional original file envelope. */
    private static read;
    /** Reads with shared Tag limits and retains the original compression/version/trailing envelope. */
    static fromBuffer(input: Uint8Array, options?: CatalogOptions): Catalog;
    /** Ordered immutable entries; the outer array is detached. */
    get entries(): CatalogEntry[];
    /** All catalog permission entries; ratings are a separate collection. */
    get all(): CatalogEntry[];
    /** Detached nested rating maps. */
    get ratings(): ReadonlyMap<string, ReadonlyMap<string, number>>;
    /** Constant-time lookup by the blueprint's stored UID. */
    find(uid: string): CatalogEntry | undefined;
    /** Case-insensitive owner filter. */
    byOwner(ownerUID: string): CatalogEntry[];
    /** Exact type-name filter, retaining unknown ordinal labels. */
    byType(type: string): CatalogEntry[];
    /** Adds a unique permission record without inventing ratings or server permissions. */
    addEntry(entry: CatalogEntry): Catalog;
    /** Removes an entry; associated rating retention is an explicit data policy left unchanged here. */
    removeEntry(uid: string): Catalog;
    /** Replaces one existing entry; absent UIDs fail rather than silently ignoring the edit. */
    updateEntry(uid: string, entry: CatalogEntry): Catalog;
    /** Sets one raw signed-byte vote without enforcing application rating policy. */
    withRating(uid: string, user: string, rating: number): Catalog;
    /** Writes the editable Tag while preserving unmodelled root sections and original names. */
    toTag(): Tag;
    /** Encodes the retained file envelope within the caller's byte ceiling. */
    toBuffer(): Buffer;
    /** JSON-safe entries and plain nested rating records. */
    toJSON(): {
        entries: ReturnType<CatalogEntry['toJSON']>[];
        ratings: Record<string, Record<string, number>>;
    };
    /** Human-readable collection sizes. */
    toString(): string;
    /** Retains source/envelope ownership across validated collection updates. */
    private updated;
    /** Maps the real sections to their existing positions, retaining extra root fields. */
    private fields;
}
export {};
