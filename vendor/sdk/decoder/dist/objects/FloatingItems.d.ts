/**
 * @fileoverview Archived metadata objects grouped by sector, as saved by MetaObjectManager.
 * The root INT is the next identifier, not an item quantity. Each sector contains
 * records [INT id, SHORT blockType, opaque payload, optional SHORT subtype].
 * Unknown fields and existing Tag/file envelopes survive immutable edits.
 * @author InitSysRev
 * @version 2.0.0
 */
import { Tag } from '../core/Tag.js';
/** Integer sector coordinates; snapshots never borrow caller-owned positions. */
export interface FloatingItemPosition {
    x: number;
    y: number;
    z: number;
}
/** One metadata object; its opaque payload is never interpreted as an item count. */
export declare class FloatingItem {
    readonly id: number;
    readonly blockType: number;
    readonly subObjectId: number;
    private readonly payloadBytes;
    private readonly template?;
    /**
     * Creates a detached archived metadata object.
     * @param id Unique nonnegative signed-int metadata identifier.
     * @param blockType Signed-short metadata type from the installation.
     * @param payload Complete metadata Tag, including unrecognized contents.
     * @param subObjectId Signed-short subtype, or -1 when unspecified.
     * @param template Internal original record snapshot for preserving extensions.
     */
    constructor(id: number, blockType: number, payload: Tag, subObjectId?: number, template?: Buffer);
    /** Returns an independent payload tree. */
    get payload(): Tag;
    /** Returns a detached copy with another identifier. */
    withId(id: number): FloatingItem;
    /** Returns a detached copy with another metadata type. */
    withBlockType(blockType: number): FloatingItem;
    /** Returns a detached copy with a replacement opaque payload. */
    withPayload(payload: Tag): FloatingItem;
    /** Returns a detached copy with another subtype. */
    withSubObjectId(subObjectId: number): FloatingItem;
    /** Parses a complete metadata record, retaining optional subtype and unknown fields. */
    static fromTag(tag: Tag): FloatingItem;
    /** Rebuilds known fields while preserving names and unrecognized record extensions. */
    toTag(): Tag;
    /** Describes the identifier and metadata type without exposing opaque bytes. */
    toString(): string;
}
/** One sector and its independently identified metadata objects. */
export declare class FloatingItemSector {
    private readonly coordinates;
    private readonly records;
    private readonly template?;
    /**
     * Creates a sector with detached coordinates and immutable object records.
     * @param sector Sector coordinates.
     * @param items Distinct metadata identifiers within the sector.
     * @param template Internal original sector snapshot for preserving extensions.
     */
    constructor(sector: FloatingItemPosition, items: readonly FloatingItem[], template?: Buffer);
    /** Detached integer coordinates. */
    get position(): FloatingItemPosition;
    /** Detached list of immutable metadata objects. */
    get items(): FloatingItem[];
    /** Replaces this sector's records while retaining its unrecognized fields. */
    withItems(items: readonly FloatingItem[]): FloatingItemSector;
    /** Moves the complete sector without borrowing the provided coordinates. */
    withPosition(sector: FloatingItemPosition): FloatingItemSector;
    /** Parses the actual [VECTOR3i sector, STRUCT objects] archive pair. */
    static fromTag(tag: Tag): FloatingItemSector;
    /** Preserves the sector envelope and extensions while encoding all current records. */
    toTag(): Tag;
}
/** Complete modern or historical metadata archive with immutable, lossless edits. */
export declare class FloatingItemsArchive {
    readonly version: number;
    readonly nextId: number;
    private readonly groups;
    private readonly template?;
    private readonly original?;
    readonly format: 'modern' | 'legacy';
    /**
     * Creates a modern archive; the counter is the next identifier, never a quantity.
     * @param version Current supported archive version (zero).
     * @param nextId Next unused metadata identifier stored in the file.
     * @param sectors Distinct sector records with globally unique item identifiers.
     * @param template Internal original root snapshot preserving unknown fields.
     * @param original Internal original complete file envelope.
     * @param legacy Internal historical direct-sector-root representation flag.
     */
    constructor(version?: number, nextId?: number, sectors?: readonly FloatingItemSector[], template?: Buffer, original?: Buffer, legacy?: boolean);
    /** Creates an empty modern archive, using the initial counter saved by the game. */
    static create(nextId?: number): FloatingItemsArchive;
    /** Detached sector list; each sector is immutable. */
    get sectors(): FloatingItemSector[];
    /** All archived objects, with their identities and complete opaque payloads. */
    get items(): FloatingItem[];
    /** Actual object count, independent of the next-id counter. */
    get totalCount(): number;
    /** Finds one object by its globally unique metadata identifier. */
    item(id: number): FloatingItem | undefined;
    /** Finds the first metadata object with a given block type. */
    byType(blockType: number): FloatingItem | undefined;
    /** Returns all objects of a metadata type without merging unrelated identifiers. */
    itemsOfType(blockType: number): FloatingItem[];
    /** Finds an exact integer sector. */
    sector(coordinates: FloatingItemPosition): FloatingItemSector | undefined;
    /** Reuses complete source snapshots while creating a separately validated archive. */
    private updated;
    /** Adds a distinct metadata object at a sector and advances the counter when necessary. */
    addItem(coordinates: FloatingItemPosition, item: FloatingItem): FloatingItemsArchive;
    /** Replaces an existing metadata object without moving it or losing its sector envelope. */
    updateItem(item: FloatingItem): FloatingItemsArchive;
    /** Removes an object by identifier, retaining empty sector envelopes and extensions. */
    removeItem(id: number): FloatingItemsArchive;
    /** Removes one complete sector explicitly. */
    removeSector(coordinates: FloatingItemPosition): FloatingItemsArchive;
    /** Changes the modern next-id counter, refusing values that collide with existing objects. */
    withNextId(nextId: number): FloatingItemsArchive;
    /** Explicitly migrates a historical archive to the modern moi envelope. */
    toModern(nextId?: number): FloatingItemsArchive;
    /** Parses modern moi or genuine historical sector-root archives without lossy fallbacks. */
    static fromTag(root: Tag): FloatingItemsArchive;
    /** Rebuilds the exact root schema, retaining all unrecognized modern fields. */
    toTag(): Tag;
    /** Serializes unchanged files byte-exactly and retains compression/version/trailing bytes on edits. */
    toBuffer(): Buffer;
    /** Reads a complete file and captures its original envelope independently of caller buffers. */
    static fromBuffer(data: Buffer | Uint8Array): FloatingItemsArchive;
    /** Describes the actual object count and independent identifier counter. */
    toString(): string;
}
