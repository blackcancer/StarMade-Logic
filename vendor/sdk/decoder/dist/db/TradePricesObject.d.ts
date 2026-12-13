/**
 * @fileoverview TradePricesObject business object
 *
 * High-level wrapper around TRADE_NODES.ITEMS (VARBINARY ~20 KB).
 *
 * Models the shop/station trade price list, matching the TradePrices /
 * TradePricePair pattern from Java.
 *
 * Convention (from Java):
 *   type < 0  →  buy order  (station buys from player; blockType = -type)
 *   type > 0  →  sell order (station sells to player;  blockType =  type)
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import { type DatabaseProfile } from './DatabaseProfile.js';
import { type TradePriceEntry } from './TradeNodeItems.js';
export { type TradePriceEntry };
/**
 * Represents the TradePricesObject model used by StarMade database object parsing.
 */
export declare class TradePricesObject {
    #private;
    /** Explicit compression contract retained across edits. */
    readonly profile: DatabaseProfile;
    readonly entDbId: bigint;
    /** Detached price entries; editing a snapshot does not edit the price list. */
    get entries(): ReadonlyArray<TradePriceEntry>;
    /**
     * Creates a TradePricesObject instance.
     *
     * @param entDbId - Input value for the constructor operation.
     * @param entries - Price entries. @param profile Explicit compression contract.
     */
    private constructor();
    /**
     * Decodes TRADE_NODES.ITEMS using the selected compression profile (current by default).
     * Returns null for absent/empty input; malformed input throws.
     */
    static fromBytes(data: Buffer | Uint8Array | null | undefined, profile?: DatabaseProfile): TradePricesObject | null;
    /** Creates an empty price list for the entity using the selected profile (current by default). */
    static empty(entDbId: bigint, profile?: DatabaseProfile): TradePricesObject;
    /**
     * Returns the number of values exposed by this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get size(): number;
    /**
     * Reports whether isEmpty is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isEmpty(): boolean;
    /** All buy orders (station buys from player). */
    get buyOrders(): TradePriceEntry[];
    /** All sell orders (station sells to player). */
    get sellOrders(): TradePriceEntry[];
    /** Finds the buy order for a given block type, if any. */
    getBuyOrder(blockType: number): TradePriceEntry | undefined;
    /** Finds the sell order for a given block type, if any. */
    getSellOrder(blockType: number): TradePriceEntry | undefined;
    /** All distinct block types with at least one entry. */
    get blockTypes(): number[];
    /**
     * Adds or replaces a buy order (station buys blockType from player).
     * type stored as -blockType per Java convention.
     */
    withBuyOrder(blockType: number, amount: number, price: number, limit?: number): TradePricesObject;
    /**
     * Adds or replaces a sell order (station sells blockType to player).
     * type stored as +blockType per Java convention.
     */
    withSellOrder(blockType: number, amount: number, price: number, limit?: number): TradePricesObject;
    /** Removes all entries for a given block type (both buy and sell). */
    withoutBlock(blockType: number): TradePricesObject;
    /** Removes the buy order for a given block type. */
    withoutBuyOrder(blockType: number): TradePricesObject;
    /** Removes the sell order for a given block type. */
    withoutSellOrder(blockType: number): TradePricesObject;
    /** Changes the entity DB ID (e.g. after entity relocation). */
    withEntDbId(id: bigint): TradePricesObject;
    /** Removes all entries. */
    cleared(): TradePricesObject;
    /** Encodes to VARBINARY bytes for TRADE_NODES.ITEMS. */
    toBytes(): Buffer;
    /** JSON projection preserving the exact signed 64-bit entity ID as decimal text. */
    toJSON(): {
        entDbId: string;
        entries: ReadonlyArray<TradePriceEntry>;
    };
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
