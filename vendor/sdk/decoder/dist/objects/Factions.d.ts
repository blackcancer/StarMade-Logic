/**
 * @fileoverview Immutable faction records with strict historical schemas, explicit roles and retained file envelopes.
 * Current and historical manager layouts follow the local FactionManager/Faction
 * format. Opaque sections and record extensions survive edits without inventing
 * administrative permissions or policies for invitations and news.
 */
import { Tag } from '../core/Tag.js';
import { type TagReadOptions } from '../core/TagParser.js';
/** Enemy relation wire code, distinct from the game's sorting weight. */
export declare const RELATION_WAR = 1;
/** Neutral relation wire code. */
export declare const RELATION_NEUTRAL = 0;
/** Friend relation wire code. */
export declare const RELATION_ALLY = 2;
/** Immutable labels; future signed-byte codes remain representable as UNKNOWN. */
export declare const RELATION_NAMES: Readonly<Record<number, string>>;
/** Editable identity and role of one member. */
export interface FactionMemberFields {
    playerUID: string;
    role: number;
}
/** An immutable member retaining optional activity, position and last-seen data. */
export declare class FactionMember implements FactionMemberFields {
    readonly playerUID: string;
    readonly role: number;
    /** Creates a member; activity defaults affect only newly created records. */
    constructor(playerUID: string, role: number, opts?: TagReadOptions);
    /** Creates a detached edit preserving all unmodelled member data. */
    with(changes: Partial<FactionMemberFields>): FactionMember;
    /** Reads mandatory STRING/BYTE fields, retaining the historical SDK INT rank until an explicit edit. */
    static fromTag(tag: Tag, opts?: TagReadOptions): FactionMember;
    /** Semantic field projection used to preserve unchanged original encodings. */
    private fields;
    /** Serializes without resetting retained activity or last-seen fields. */
    toTag(): Tag;
}
/** Editable undirected relation fields, with original endpoint order retained. */
export interface FactionRelationFields {
    factionA: number;
    factionB: number;
    relation: number;
}
/** An immutable relation; unknown signed-byte relation codes remain explicit. */
export declare class FactionRelation implements FactionRelationFields {
    readonly factionA: number;
    readonly factionB: number;
    readonly relation: number;
    /** Creates a relation without imposing diplomatic gameplay policy. */
    constructor(factionA: number, factionB: number, relation: number, opts?: TagReadOptions);
    /** Returns an immutable edit while retaining extensions and saved endpoint names. */
    with(changes: Partial<FactionRelationFields>): FactionRelation;
    /** Human-readable relation name, including unknown future codes. */
    get relationName(): string;
    /** Whether this relation is enemy. */
    get isWar(): boolean;
    /** Whether this relation is neutral. */
    get isNeutral(): boolean;
    /** Whether this relation is friend. */
    get isAlly(): boolean;
    /** Requires the actual INT/INT/BYTE triple before exposing a relation. */
    static fromTag(tag: Tag, opts?: TagReadOptions): FactionRelation;
    /** Current relation fields with their actual storage widths. */
    private fields;
    /** Writes only explicit relation changes. */
    toTag(): Tag;
}
/** Named faction creation/edit fields; role permissions must always be supplied explicitly. */
export interface FactionFields {
    id: number;
    name: string;
    description: string;
    dateCreated: bigint;
    members: readonly FactionMember[];
    openToJoin: boolean;
    homebaseUID: string;
    password: string;
    allyNeutral: boolean;
    attackNeutral: boolean;
    factionPoints: number;
    factionMode: number;
    showInHub: boolean;
    roles: Tag;
    code: string;
}
/** A detached faction retaining all unmodelled statistics, colors, home data and extensions. */
export declare class Faction implements FactionFields {
    readonly id: number;
    readonly name: string;
    readonly description: string;
    readonly dateCreated: bigint;
    readonly openToJoin: boolean;
    readonly homebaseUID: string;
    readonly password: string;
    readonly allyNeutral: boolean;
    readonly attackNeutral: boolean;
    readonly factionMode: number;
    readonly showInHub: boolean;
    readonly isNPC: boolean;
    readonly code: string;
    private readonly people;
    private readonly roleBytes;
    readonly factionPoints: number;
    /** Creates a faction with explicit roles; the final isNPC argument is checked against the actual ID interval. */
    constructor(id: number, name: string, description: string, dateCreated: bigint, members: readonly FactionMember[], openToJoin: boolean, homebaseUID: string, password: string, allyNeutral: boolean, attackNeutral: boolean, factionPoints: number, factionMode: number, showInHub: boolean, isNPC: boolean, roles?: Tag, code?: string, opts?: TagReadOptions);
    /** Named creation avoids positional permission/identity arguments. */
    static create(fields: FactionFields, opts?: TagReadOptions): Faction;
    /** Detached immutable member list. */
    get members(): FactionMember[];
    /** Detached complete role configuration, including unknown role extensions. */
    get roles(): Tag;
    /** Number of complete modeled members. */
    get memberCount(): number;
    /** Returns an immutable edit preserving original records for surviving member UIDs. */
    with(changes: Partial<FactionFields>): Faction;
    /** Current modeled fields; collection and role names are retained from the source snapshot. */
    private fields;
    /** Serializes edits with real defaults only when newly introduced optional fields need them. */
    toTag(): Tag;
    /** Reads mandatory fields and only the historical optional suffixes supported by the game. */
    static fromTag(tag: Tag, id: number, opts?: TagReadOptions): Faction;
    /** Describes the current faction without exposing passwords or permission masks. */
    toString(): string;
}
/** An immutable current or historical faction archive retaining opaque policy sections. */
export declare class FactionManager {
    #private;
    readonly version: number;
    readonly lastUpdate: bigint;
    private readonly entries;
    private readonly links;
    /** Creates a current-layout manager and detaches caller-owned maps and arrays. */
    constructor(version: number, factions: ReadonlyMap<number, Faction>, relations: readonly FactionRelation[], lastUpdate: bigint, opts?: TagReadOptions);
    /** Detached map of immutable factions. */
    get factions(): Map<number, Faction>;
    /** Detached relation list. */
    get relations(): FactionRelation[];
    /** Finds an actual faction identity. */
    get(id: number): Faction | undefined;
    /** Returns factions in persisted map order. */
    get all(): Faction[];
    /** Selects the factions outside the NPC interval. */
    get playerFactions(): Faction[];
    /** Selects the game's exact NPC interval. */
    get npcFactions(): Faction[];
    /** Looks up an undirected relation without changing its original endpoint order. */
    getRelation(a: number, b: number): FactionRelation | undefined;
    /** Selects all relations touching one faction. */
    getRelationsOf(id: number): FactionRelation[];
    /** Applies a new collection snapshot while preserving wrappers, source fields and the file envelope. */
    private updated;
    /** Adds or replaces a faction, retaining the existing faction's unmodelled fields on replacement. */
    setFaction(faction: Faction): FactionManager;
    /** Removes one faction and its modeled relations, leaving opaque policy sections untouched. */
    removeFaction(id: number): FactionManager;
    /** Changes or adds one relation while retaining existing endpoint order and record extensions. */
    setRelation(a: number, b: number, relation: number): FactionManager;
    /** Changes the saved timestamp without altering the archive schema. */
    withLastUpdate(lastUpdate: bigint): FactionManager;
    /** Parses only the recognized current/legacy manager layouts with their actual mandatory fields. */
    static fromTag(root: Tag, opts?: TagReadOptions): FactionManager;
    /** Renders actual collection slots, preserving original wrapper keys even when an old key differs from the inner ID. */
    private fields;
    /** Builds a current archive or retains the entire historical/opaque source tree. */
    toTag(): Tag;
    /** Returns detached file bytes, preserving compression/version/trailing data exactly when unchanged. */
    toBuffer(): Buffer;
    /** Reads within caller-selected limits and charges each shared external-file budget once. */
    static fromBuffer(data: Buffer | Uint8Array, opts?: TagReadOptions): FactionManager;
    /** Describes the represented collections without exposing policy payloads. */
    toString(): string;
}
