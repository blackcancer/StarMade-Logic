/**
 * @fileoverview Trade Node DB — TRADE_NODES.ITEMS decoder/encoder
 *
 * Covers the VARBINARY column of the TRADE_NODES table in the StarMade HSQLDB.
 *
 * TRADE_NODES.ITEMS (VARBINARY ~20 KB)
 *   Written by ShoppingAddOn.serializeTradePrices() via DataOutputStream.
 *
 * Wire format:
 *   int   uncompressedSize   — byte count of the inflated payload
 *   int   deflatedSize       — byte count of the zlib-deflated payload
 *   byte[deflatedSize]       — zlib-wrapped DEFLATE (raw only with legacy-sdk) of the payload
 *
 * Payload (TradePrices.serialize, DataOutput big-endian):
 *   long  entDbId            — entity DB ID of the shop/station
 *   int   count              — number of price entries
 *   [count × TradePriceEntry]
 *
 * TradePriceEntry:
 *   short  type    — block type ID; negative = buy order, positive = sell order
 *   int    amount  — quantity available
 *   int    price   — price per unit (credits)
 *   int    limit   — trade limit (-1 = unlimited)
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import { type DatabaseProfile } from './DatabaseProfile.js';
/**
 * Describes the TradePriceEntry data shape used by StarMade database object parsing.
 */
export interface TradePriceEntry {
    /**
     * Block type ID.
     * Negative = buy order (station buys from player): abs(type) = block type.
     * Positive = sell order (station sells to player).
     */
    type: number;
    /** Whether this is a buy order (station buys from player). */
    isBuyOrder: boolean;
    /** Resolved (absolute) block type ID. */
    blockType: number;
    /** Available quantity. */
    amount: number;
    /** Price per unit in credits. */
    price: number;
    /** Trade limit (-1 = unlimited). */
    limit: number;
}
/**
 * Describes the TradePrices data shape used by StarMade database object parsing.
 */
export interface TradePrices {
    /** Entity DB ID of the shop/station owning this price list. */
    entDbId: bigint;
    /** Price entries (buy and sell orders). */
    entries: TradePriceEntry[];
}
/**
 * Decodes `TRADE_NODES.ITEMS`; current uses zlib, explicit legacy-sdk uses raw DEFLATE.
 *
 * Returns null for null/empty input.
 * Throws on malformed zlib data.
 */
export declare function decodeTradeNodeItems(data: Buffer | Uint8Array | null | undefined, profile?: DatabaseProfile): TradePrices | null;
/**
 * Encodes trade prices as current zlib bytes, or raw DEFLATE with explicit legacy-sdk.
 */
export declare function encodeTradeNodeItems(prices: TradePrices, profile?: DatabaseProfile): Buffer;
