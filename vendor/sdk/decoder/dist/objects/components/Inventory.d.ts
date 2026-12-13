/**
 * @fileoverview Inventory
 *
 * Defines reusable domain components used by StarMade entity object models.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Inventory — inventory of a StarMade entity.
 *
 * Real inv1 data contains LIST<INT> slots, LIST<SHORT> types and STRUCT values.
 * Stash/factory envelopes and opaque metadata survive edits. The obsolete SDK's
 * anonymous tuple encoding is available only through explicit legacy methods.
 */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
/**
 * Describes the ItemMeta data shape used by high-level entity component modelling.
 */
export interface ItemMeta {
    id: number;
    type: number;
    /** Legacy SDK placeholder; only zero is representable in either inventory encoding. */
    orientation: number;
    subId: number;
    /** Opaque metadata payload; its contents are not an item quantity. */
    payload?: Tag;
}
/** One multislot contains distinct regular types belonging to the same inventory group. */
export interface ItemGroup {
    name: string;
    items: {
        type: number;
        count: number;
    }[];
}
/** Optional caller constraint; the file itself does not encode a universal inventory volume limit. */
export interface InventoryCapacity {
    maximum: number;
    volumeOf: (type: number) => number;
}
/** Optional occupied-slot bound retained by every immutable edit after reading. */
export interface InventoryReadOptions extends TagReadOptions {
    maxSlots?: number;
}
/** JSON-safe item projection; opaque payloads contain complete encoded Tags, never truncated previews. */
export interface ItemStackJSON {
    slot: number;
    type: number;
    count: number;
    meta?: Omit<ItemMeta, 'payload'> & {
        payloadTagBase64?: string;
    };
    group?: ItemGroup;
}
/**
 * Represents the ItemStack model used by high-level entity component modelling.
 */
export declare class ItemStack {
    readonly slot: number;
    /** Block type ID */
    readonly type: number;
    /** Quantity */
    readonly count: number;
    private readonly _meta?;
    private readonly _group?;
    private readonly options;
    /**
     * Creates a ItemStack instance.
     *
     * @param slot - Input value for the constructor operation.
     * @param type - Input value for the constructor operation.
     * @param count - Input value for the constructor operation.
     * @param meta - Input value for the constructor operation.
     */
    constructor(slot: number, 
    /** Block type ID */
    type: number, 
    /** Quantity */
    count: number, 
    /** Optional metadata (orientation, subtype...) */
    meta?: ItemMeta, group?: ItemGroup, options?: TagReadOptions);
    /** Detached metadata, including its opaque payload, so callers cannot mutate a stored stack. */
    get meta(): ItemMeta | undefined;
    /** Detached multislot membership; the containing slot's count is not one constituent's count. */
    get group(): ItemGroup | undefined;
    /** Moves the same complete stack to another slot without sharing mutable metadata. */
    withSlot(slot: number): ItemStack;
    /** Creates one metadata object without inventing an orientation or treating payload bytes as quantity. */
    static special(slot: number, meta: Omit<ItemMeta, 'orientation'> & {
        payload: Tag;
    }, options?: TagReadOptions): ItemStack;
    /** Creates a grouped slot; one remaining member becomes a regular stack as in the game format. */
    static grouped(slot: number, name: string, items: ItemGroup['items'], options?: TagReadOptions): ItemStack;
    /** Detached JSON projection; opaque Tags are represented as exact base64 binary envelopes. */
    toJSON(): ItemStackJSON;
    /**
     * Returns a copy updated with Count.
     *
     * @param count - Input value for the withCount operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCount(count: number): ItemStack;
    /**
     * Returns a copy updated with Type.
     *
     * @param type - Input value for the withType operation.
     * @returns The computed StarMade-Decoder value.
     */
    withType(type: number): ItemStack;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
/**
 * Represents the Inventory model used by high-level entity component modelling.
 */
export declare class Inventory {
    #private;
    private readonly template?;
    /** Map<slot, ItemStack> */
    private readonly _slots;
    readonly maxSlots: number;
    private readonly options;
    /**
     * Creates a Inventory instance.
     *
     * @param slots - Input value for the constructor operation.
     * @param maxSlots - Input value for the constructor operation.
     */
    constructor(slots: ReadonlyMap<number, ItemStack>, maxSlots?: number, template?: Buffer | undefined, options?: InventoryReadOptions);
    static EMPTY: Inventory;
    /**
     * Creates a value from Tag.
     *
     * @param tag - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(tag: Tag, options?: InventoryReadOptions): Inventory;
    /** Explicit compatibility reader for anonymous old-SDK tuples, including their historical lossy fallbacks. */
    static fromLegacyTag(tag: Tag, options?: InventoryReadOptions): Inventory;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /** Explicit obsolete SDK tuple writer; this representation is not a current game inventory. */
    toLegacyTag(): Tag;
    /**
     * Returns the requested value.
     *
     * @param slot - Input value for the get operation.
     * @returns The computed StarMade-Decoder value.
     */
    get(slot: number): ItemStack | undefined;
    /**
     * Reports whether has is true for the current value.
     *
     * @param slot - Input value for the has operation.
     * @returns The computed StarMade-Decoder value.
     */
    has(slot: number): boolean;
    /**
     * Handles the items operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get items(): ItemStack[];
    /**
     * Returns the number of values exposed by this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get size(): number;
    /**
     * Reports whether the caller's occupied-slot limit has been reached; no game capacity is inferred.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isFull(): boolean;
    /** Index both the group total and each constituent once, preserving slot iteration order. */
    private types;
    /** Detached matching slots in inventory order. */
    byType(type: number): ItemStack[];
    /** Total for one block type, including grouped members. */
    countOf(type: number): number;
    /** Applies ordered replacements with intermediate capacity and payload checks, copying the inventory once. */
    withEdits(edits: Iterable<{
        slot: number;
        item: ItemStack | null;
    }>): Inventory;
    /**
     * Stores the requested value.
     *
     * @param item - Input value for the set operation.
     * @returns The computed StarMade-Decoder value.
     */
    set(item: ItemStack): Inventory;
    /**
     * Handles the remove operation used by high-level entity component modelling.
     *
     * @param slot - Input value for the remove operation.
     * @returns The computed StarMade-Decoder value.
     */
    remove(slot: number): Inventory;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): Inventory;
    /** Replaces only item contents while retaining this inventory's stash/factory metadata envelope. */
    withContents(inventory: Inventory): Inventory;
    /** Adds regular items into a compatible stack or the first unused slot, without overflow. */
    add(type: number, count: number, slot?: number): Inventory;
    /** Splits a regular stack into an unused slot; failure leaves the original inventory unchanged. */
    split(sourceSlot: number, destinationSlot: number, count: number): Inventory;
    /** Merges two regular stacks of the same type with signed-int overflow checks. */
    merge(sourceSlot: number, destinationSlot: number): Inventory;
    /** Transfers atomically between two inventories; special/grouped stacks can only move in full. */
    transferTo(target: Inventory, sourceSlot: number, destinationSlot: number, amount?: number, capacity?: InventoryCapacity): {
        source: Inventory;
        target: Inventory;
    };
    /** Computes volume using an explicit catalogue policy, including each multislot constituent. */
    usedVolume(volumeOf: (type: number) => number): number;
    /** Applies a caller-supplied capacity; the SDK does not invent server/game capacity rules. */
    assertCapacity(capacity: InventoryCapacity): this;
    /** JSON-safe item projection; null means no caller-supplied occupied-slot limit, not game capacity. */
    toJSON(): {
        items: ItemStackJSON[];
        maxSlots: number | null;
    };
    /** Requires an occupied source slot before an immutable transaction. */
    private requireItem;
    /** Requires a positive amount that fits the source stack. */
    private static checkAmount;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
