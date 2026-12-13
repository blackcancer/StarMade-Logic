/** @fileoverview Validated trade-file records, with retained source fields and compression envelopes. */
import { Tag } from '../core/Tag.js';
import { type TagReadOptions } from '../core/TagParser.js';
import { ElementCountMap } from './Serializables.js';
import type { Vector3i } from '../types/Vectors.js';
/** Explicit persisted route fields; no economy or administrative policy is inferred. */
export interface TradeRouteFields {
    blocks: ElementCountMap;
    blockPrice: bigint;
    deliveryPrice: bigint;
    startTime: bigint;
    fromId: bigint;
    toId: bigint;
    fleetId: bigint;
    volume: number;
    startSystem: Vector3i;
    targetSystem: Vector3i;
    currentSector: Vector3i;
    fromFactionId: number;
    toFactionId: number;
    fromPlayer: string;
    toPlayer: string;
    fromStation: string;
    toStation: string;
    startSector: Vector3i;
    sectorWayPoints: readonly Vector3i[];
}
/** Immutable trade record with faithful opaque extension retention. */
export declare class TradeRoute implements TradeRouteFields {
    #private;
    readonly blockPrice: bigint;
    readonly deliveryPrice: bigint;
    readonly startTime: bigint;
    readonly fromId: bigint;
    readonly toId: bigint;
    readonly fleetId: bigint;
    readonly volume: number;
    readonly startSystem: Vector3i;
    readonly targetSystem: Vector3i;
    readonly currentSector: Vector3i;
    readonly fromFactionId: number;
    readonly toFactionId: number;
    readonly fromPlayer: string;
    readonly toPlayer: string;
    readonly fromStation: string;
    readonly toStation: string;
    readonly startSector: Vector3i;
    private readonly counts;
    private readonly points;
    private readonly payloadSource;
    private readonly options;
    /** Creates a route from explicit wire values and validates it before exposing the model. */
    constructor(blocks: ElementCountMap, blockPrice: bigint, deliveryPrice: bigint, startTime: bigint, fromId: bigint, toId: bigint, fleetId: bigint, volume: number, startSystem: Vector3i, targetSystem: Vector3i, currentSector: Vector3i, fromFactionId: number, toFactionId: number, fromPlayer: string, toPlayer: string, fromStation: string, toStation: string, startSector: Vector3i, sectorWayPoints: readonly Vector3i[], options?: TagReadOptions);
    /** Creates a record with named fields and caller-selected codec limits. */
    static create(fields: TradeRouteFields, options?: TagReadOptions): TradeRoute;
    /** Detached block counts; changing the returned legacy value cannot mutate the route. */
    get blocks(): ElementCountMap;
    /** Detached waypoints in their persisted order. */
    get sectorWayPoints(): Vector3i[];
    /** Returns a validated revision that retains source-only fields and names. */
    with(changes: Partial<TradeRouteFields>): TradeRoute;
    /** Reads the versioned tuple strictly; damaged fields are never silently substituted. */
    static fromTag(tag: Tag, options?: TagReadOptions): TradeRoute;
    /** Encodes represented blocks without filtering zero/negative stored quantities. */
    private fields;
    /** Renders a payload while retaining unknown slots and unchanged source representations. */
    private payload;
    /** Returns a detached complete route tree. */
    toTag(): Tag;
    /** JSON uses decimal strings for 64-bit fields without losing precision. */
    toJSON(): object;
    /** Human-readable diagnostic, independent from the wire representation. */
    toString(): string;
}
/** Immutable collection for TRADING.tag; all edits validate indices and preserve source envelopes. */
export declare class TradingManager {
    readonly version: number;
    private readonly values;
    private readonly options;
    /** Creates a complete versioned manager; routes are immutable and the array is copied. */
    constructor(version: number, routes: readonly TradeRoute[], options?: TagReadOptions);
    /** Detached route array. */
    get routes(): TradeRoute[];
    /** Returns routes originating in one faction. */
    routesFrom(factionId: number): TradeRoute[];
    /** Returns routes addressed to one faction. */
    routesTo(factionId: number): TradeRoute[];
    /** Returns routes in either direction between two factions. */
    routesBetween(a: number, b: number): TradeRoute[];
    /** Appends a route, preserving existing order. */
    addRoute(route: TradeRoute): TradingManager;
    /** Removes one existing index. */
    removeRoute(index: number): TradingManager;
    /** Replaces one existing index. */
    updateRoute(index: number, route: TradeRoute): TradingManager;
    /** Rejects missing indices instead of silently ignoring edits. */
    private checkIndex;
    /** Carries immutable source metadata to a validated replacement collection. */
    private updated;
    /** Reads every route strictly and retains unknown manager fields. */
    static fromTag(root: Tag, options?: TagReadOptions): TradingManager;
    /** Known fields at their persisted positions. */
    private fields;
    /** Returns a detached, field-preserving root. */
    toTag(): Tag;
    /** Serializes original bytes when unchanged, retaining compression/version/trailer after edits. */
    toBuffer(): Buffer;
    /** Reads one file with explicit codec limits. */
    static fromBuffer(data: Uint8Array, options?: TagReadOptions): TradingManager;
    /** Exact JSON projection independent from retained binary metadata. */
    toJSON(): object;
    /** Human-readable collection summary. */
    toString(): string;
}
