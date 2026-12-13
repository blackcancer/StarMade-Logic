import { type FormatLimits } from '../core/FormatLimits.js';
import { RawElement } from '../serializable/Factories.js';
import { type BlockPosition } from './ElementPosition.js';
import { Tag } from '../core/Tag.js';
import type { TagReadOptions } from '../core/TagParser.js';
/** One persisted controller/type record; duplicate records remain visible. */
export interface ControlLink {
    from: BlockPosition;
    type: number;
    targets: BlockPosition[];
}
/** Tag traversal limits plus byte/record ceilings retained by controller-map edits. */
export interface ControlElementMapperOptions extends TagReadOptions, FormatLimits {
}
/** Controller links retain source Tags or disk/network envelopes; raw edits use canonical disk-v2. */
export declare class ControlElementMapper {
    #private;
    static readonly FACTORY_ID = 0;
    static readonly DISK_HEADER = -1026;
    /** Takes detached controller/type/target snapshots; budgets count all three collection levels. */
    constructor(links: ControlLink[], options?: FormatLimits);
    /** Detached records; empty controller records are retained privately for serialization. */
    get links(): ControlLink[];
    /** Reads all supported disk and compact network versions, rejecting truncation and suffixes. */
    static fromRaw(raw: Uint8Array, options?: FormatLimits): ControlElementMapper;
    /**
     * Reads cs1 SERIALIZABLE, cs0 packed int32 records, or historical nested controller tuples.
     * Unknown block types, repeated rows, empty controllers, names and tuple extensions remain intact.
     * Format byte limits cover the complete Tag; entry limits count controllers, types and targets.
     */
    static fromTag(tag: Tag, options?: ControlElementMapperOptions): ControlElementMapper;
    /** Returns the complete detached source representation; new/raw models use SERIALIZABLE cs1. */
    toTag(): Tag;
    /** Writes untouched bytes exactly; edits use disk-v2 while retaining empty controller records. */
    toRaw(): Uint8Array;
    /** Wraps a detached payload for insertion into a Tag. */
    toRawElement(): RawElement;
    /** Appends a persisted link, retaining all existing records and empty controllers. */
    addLink(from: BlockPosition, type: number, target: BlockPosition): ControlElementMapper;
    /** Removes every record at the specified controller, including empty records. */
    removeFrom(from: BlockPosition): ControlElementMapper;
    /** Detached JSON view including empty controller records. */
    toJSON(): unknown;
    /** Diagnostic description. */
    toString(): string;
}
/** One persisted element count, including zero, negative and unknown type IDs. */
export interface BlockCount {
    type: number;
    count: number;
}
/** Lossless row storage; effective map operations use the last row for each type, as the game reader does. */
export declare class ElementCountMap {
    #private;
    static readonly FACTORY_ID = 1;
    /** Copies every row without applying game block filtering or discarding nonpositive values. */
    constructor(counts: BlockCount[], options?: FormatLimits);
    /** Detached persisted rows; duplicates retain their order. */
    get counts(): BlockCount[];
    /** Parses exactly the declared count. */
    static fromRaw(raw: Uint8Array, options?: FormatLimits): ElementCountMap;
    /** Encodes every row, including values 0 and -1. */
    toRaw(): Uint8Array;
    /** Wraps a detached Tag payload. */
    toRawElement(): RawElement;
    /** Exact effective total; at most 2^16 int32 values keep its magnitude at or below 2^47. */
    get totalBlocks(): number;
    /** Exact sum of the last persisted count for each type. */
    get totalBlocksBigInt(): bigint;
    /** Returns the last value for a type, or zero when absent. */
    getCount(type: number): number;
    /** Replaces all rows for this type with the explicitly requested value, including zero or negative values. */
    setCount(type: number, count: number): ElementCountMap;
    /** Removes all rows for a type; unlike setCount(type, 0), this removes the stored record. */
    removeType(type: number): ElementCountMap;
    /** Detached JSON representation. */
    toJSON(): unknown;
    /** Diagnostic description. */
    toString(): string;
}
/** Supported on-disk enum names in ordinal order. */
export type NPCEventType = 'GROWN' | 'WAR' | 'PEACE' | 'ALLIES' | 'TRADING' | 'LOST_STATION' | 'LOST_TERRITORY';
/** TRADING stores both endpoints as signed int32 coordinates. */
export interface NPCRoute {
    from: BlockPosition;
    to: BlockPosition;
}
/** NPC event with its required subtype payload; unknown ordinals cannot be delimited safely. */
export declare class NPCFactionNewsEvent {
    #private;
    readonly eventType: NPCEventType;
    readonly time: bigint;
    readonly factionId: number;
    readonly otherEnt?: string | undefined;
    static readonly FACTORY_ID = 2;
    /** Creates a validated event: 0/6 require system, 1/2/3/5 require otherEnt, 4 requires route. */
    constructor(eventType: NPCEventType, time: bigint, factionId: number, system?: BlockPosition, otherEnt?: string | undefined, route?: NPCRoute, options?: FormatLimits);
    /** Detached system coordinate, if this subtype carries one. */
    get system(): BlockPosition | undefined;
    /** Detached trading endpoints, if this subtype carries them. */
    get route(): NPCRoute | undefined;
    /** Enum name used by existing callers. */
    get eventTypeName(): NPCEventType;
    /** Reads the source-defined payload for all seven ordinals. */
    static fromRaw(raw: Uint8Array, options?: FormatLimits): NPCFactionNewsEvent;
    /** Encodes the required subtype payload, including an empty modified-UTF string. */
    toRaw(): Uint8Array;
    /** Wraps a detached Tag payload. */
    toRawElement(): RawElement;
    /** JSON projection with exact decimal time. */
    toJSON(): unknown;
    /** Diagnostic description. */
    toString(): string;
}
/** Ordered persisted int64 rows; duplicate values are preserved rather than silently deduplicated. */
export declare class LongSet {
    #private;
    static readonly FACTORY_ID = 3;
    /** Takes an int64 snapshot; arbitrary longs need not represent block coordinates. */
    constructor(values: bigint[], options?: FormatLimits);
    /** Detached stored values. */
    get values(): bigint[];
    /** Parses exactly the declared number of int64 values. */
    static fromRaw(raw: Uint8Array, options?: FormatLimits): LongSet;
    /** Encodes all persisted rows. */
    toRaw(): Uint8Array;
    /** Wraps a detached Tag payload. */
    toRawElement(): RawElement;
    /** Decodes the low 48 bits as signed-short positions. */
    get positions(): BlockPosition[];
    /** Tests the presence of an exact int64 value. */
    has(index: bigint): boolean;
    /** Appends one row without changing existing duplicates. */
    add(index: bigint): LongSet;
    /** Appends a signed-short position without silently wrapping coordinates. */
    addPos(x: number, y: number, z: number): LongSet;
    /** Removes every occurrence of an exact int64 value. */
    remove(index: bigint): LongSet;
    /** Exact int64 JSON values as decimal strings. */
    toJSON(): unknown;
    /** Diagnostic description. */
    toString(): string;
}
/** A persisted copied block and its optional connection metadata. */
export interface BufferedBlock {
    x: number;
    y: number;
    z: number;
    data: number;
    hasMeta: boolean;
    controllerPos?: bigint;
    connectedFrom?: bigint[];
}
/** Copy/paste records; untouched preallocation hints and boolean bytes survive exactly. */
export declare class BlockBuffer {
    #private;
    static readonly FACTORY_ID = 4;
    /** Copies blocks; absent metadata defaults to controller 0 and no connections only when hasMeta is true. */
    constructor(blocks: BufferedBlock[], options?: FormatLimits);
    /** Detached block and nested connection records. */
    get blocks(): BufferedBlock[];
    /** Strict record parsing; header allocation hints are bounded but do not override actual records. */
    static fromRaw(raw: Uint8Array, options?: FormatLimits): BlockBuffer;
    /** Emits source bytes unchanged, or a new buffer with exact allocation hints. */
    toRaw(): Uint8Array;
    /** Wraps a detached Tag payload. */
    toRawElement(): RawElement;
    /** Number of stored block records. */
    get blockCount(): number;
    /** Detached JSON with int64 values represented exactly. */
    toJSON(): unknown;
    /** Diagnostic description. */
    toString(): string;
}
/** One vector record; persisted duplicates retain their ordering. */
export interface Vec3fEntry {
    key: bigint;
    x: number;
    y: number;
    z: number;
}
/** A signed-int64 to IEEE float32-vector map with detached immutable edits. */
export declare class Long2Vector3fMap {
    #private;
    static readonly FACTORY_ID = 5;
    /** Validates and snapshots keys and float32 vectors. */
    constructor(entries: Vec3fEntry[], options?: FormatLimits);
    /** Detached persisted rows. */
    get entries(): Vec3fEntry[];
    /** Parses exactly the declared number of vectors. */
    static fromRaw(raw: Uint8Array, options?: FormatLimits): Long2Vector3fMap;
    /** Encodes all persisted vector rows. */
    toRaw(): Uint8Array;
    /** Wraps a detached Tag payload. */
    toRawElement(): RawElement;
    /** Detached effective value; duplicate keys use the last row. */
    get(key: bigint): Vec3fEntry | undefined;
    /** Replaces all occurrences of a key, preserving other records. */
    set(key: bigint, x: number, y: number, z: number): Long2Vector3fMap;
    /** Removes all occurrences of a key. */
    delete(key: bigint): Long2Vector3fMap;
    /** Exact int64 and IEEE-special JSON values. */
    toJSON(): unknown;
    /** Diagnostic description. */
    toString(): string;
}
/** Persisted transform floats: origin first, then a row-major 3-by-3 matrix. */
export interface Transform {
    originX: number;
    originY: number;
    originZ: number;
    m00: number;
    m01: number;
    m02: number;
    m10: number;
    m11: number;
    m12: number;
    m20: number;
    m21: number;
    m22: number;
}
/** One transform row. */
export interface TransformEntry {
    key: bigint;
    transform: Transform;
}
/** Signed-int64 to transform map with preserved wire row order. */
export declare class Long2TransformMap {
    #private;
    static readonly FACTORY_ID = 6;
    /** Validates and snapshots all twelve persisted float32 components. */
    constructor(entries: TransformEntry[], options?: FormatLimits);
    /** Detached rows and nested transforms. */
    get entries(): TransformEntry[];
    /** Parses exactly the declared number of transforms. */
    static fromRaw(raw: Uint8Array, options?: FormatLimits): Long2TransformMap;
    /** Encodes origin and matrix in their persisted order. */
    toRaw(): Uint8Array;
    /** Wraps a detached Tag payload. */
    toRawElement(): RawElement;
    /** Detached effective value; the final row wins for duplicate keys. */
    get(key: bigint): TransformEntry | undefined;
    /** Replaces every row for a key with a detached transform. */
    set(key: bigint, transform: Transform): Long2TransformMap;
    /** Removes every row for a key. */
    delete(key: bigint): Long2TransformMap;
    /** Exact int64 and IEEE-special JSON values. */
    toJSON(): unknown;
    /** Diagnostic description. */
    toString(): string;
}
/** Decodes a known payload under caller budgets; unknown factories retain opaque detached bytes. */
export declare function decodeSerializable(elem: RawElement, options?: FormatLimits): ControlElementMapper | ElementCountMap | NPCFactionNewsEvent | LongSet | BlockBuffer | Long2Vector3fMap | Long2TransformMap | RawElement;
