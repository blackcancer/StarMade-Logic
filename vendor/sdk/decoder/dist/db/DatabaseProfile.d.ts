/** @fileoverview Versioned database ordinal and compression contracts. */
/** Explicit wire contracts. Current means StarMade-Open e5a3b49d8; legacy-sdk preserves SDK 2.0.1 ordinals. */
export type DatabaseProfile = 'current' | 'legacy-sdk';
/** Current game fleet command ordinals. */
export declare const FLEET_COMMAND_TYPES: readonly ["IDLE", "MOVE_FLEET", "PATROL_FLEET", "TRADE_FLEET_NPC", "TRADE_FLEET_ACTIVE", "TRADE_FLEET_WAITING", "FLEET_ATTACK", "FLEET_DEFEND", "ESCORT", "REPAIR", "STANDOFF", "RECON_FLEET", "SENTRY_FORMATION", "SENTRY", "FLEET_IDLE_FORMATION", "CALL_TO_CARRIER", "MINE_IN_SECTOR", "CLOAK", "UNCLOAK", "JAM", "UNJAM", "ACTIVATE_REMOTE", "INTERDICT", "STOP_INTERDICT"];
/** Historical SDK command ordinals, not a certification of a game version. */
export declare const LEGACY_FLEET_COMMAND_TYPES: readonly ["IDLE", "MOVE_FLEET", "PATROL_FLEET", "TRADE_FLEET", "REPAIR_FLEET", "FLEET_ATTACK", "FLEET_DEFEND", "ESCORT", "REPAIR", "ARTILLERY", "SENTRY_FORMATION", "SENTRY", "FLEET_IDLE_FORMATION", "CALL_TO_CARRIER", "MINE_IN_SECTOR", "CLOAK", "UNCLOAK", "JAM", "UNJAM", "ACTIVATE_REMOTE", "INTERDICT", "STOP_INTERDICT"];
/** Current game sector ordinals. */
export declare const SECTOR_TYPES: readonly ["SPACE_STATION", "ASTEROID", "PLANET", "MAIN", "SUN", "BLACK_HOLE", "VOID", "LOW_ASTEROID", "GIANT", "DOUBLE_STAR"];
/** Historical SDK sector ordinals. */
export declare const LEGACY_SECTOR_TYPES: readonly ["SPACE_STATION", "ASTEROID", "PLANET", "GAS_PLANET", "MAIN", "SUN", "BLACK_HOLE", "VOID", "LOW_ASTEROID", "GIANT", "DOUBLE_STAR"];
/** Current game planet ordinals. */
export declare const PLANET_TYPES: readonly ["MARS", "EARTH", "DESERT", "PURPLE", "ICE"];
/** Historical SDK planet labels. */
export declare const LEGACY_PLANET_TYPES: readonly ["ICE", "DESERT", "TERRAN", "GAS_GIANT", "TOXIC", "LAVA", "BARREN"];
/** Command names available across explicitly selected profiles. */
export type FleetCommandType = typeof FLEET_COMMAND_TYPES[number] | typeof LEGACY_FLEET_COMMAND_TYPES[number];
/** Sector names available across explicitly selected profiles. */
export type SectorType = typeof SECTOR_TYPES[number] | typeof LEGACY_SECTOR_TYPES[number];
/** Planet names available across explicitly selected profiles. */
export type PlanetType = typeof PLANET_TYPES[number] | typeof LEGACY_PLANET_TYPES[number];
/** Ordinal and compression settings for a database profile. */
export interface DatabaseContract {
    /** Command names indexed by wire ordinal. */
    readonly fleetCommands: readonly FleetCommandType[];
    /** Sector names indexed by wire ordinal. */
    readonly sectorTypes: readonly SectorType[];
    /** Planet names indexed by metadata ordinal. */
    readonly planetTypes: readonly PlanetType[];
    /** Whether trade payloads use the historical SDK's raw DEFLATE. */
    readonly rawDeflate: boolean;
}
/** Select a contract explicitly; never guess a profile from ambiguous ordinals. */
export declare function getDatabaseProfile(profile?: DatabaseProfile): DatabaseContract;
