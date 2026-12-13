/**
 * @fileoverview System DB — SYSTEMS.INFOS and SYSTEMS.RESOURCES decoders/encoders
 *
 * Covers the two VARBINARY columns of the SYSTEMS table in the StarMade HSQLDB.
 *
 * SYSTEMS.INFOS (VARBINARY = 16³ × 2 = 8192 bytes)
 *   Flat byte array of sector placement info within a star system.
 *   Written by StellarSystem (Java field `protected byte[] infos`).
 *   Indexed by: (z * 16 * 16 + y * 16 + x) * DATA_SIZE
 *   Each sector entry = 2 bytes:
 *     byte[0] sectorType  — SectorType ordinal (see SECTOR_TYPES)
 *     byte[1] metadata    — varies by type (e.g. PlanetType ordinal for PLANET)
 *
 * SYSTEMS.RESOURCES (VARBINARY = 16 current / 19 extended bytes)
 *   Flat byte array of resource densities.
 *   Current VoidSystem stores 16 slots; the canonical SDK view also supports three extended slots.
 *   Index = position in ElementKeyMap.resources array.
 *   Value = resource density (0 = absent).
 *
 * @author InitSysRev
 * @version 1.1.0
 */
/** System grid side length (VoidSystem.SYSTEM_SIZE = 16). */
export declare const SYSTEM_SIZE = 16;
/** Bytes per sector entry (StellarSystem.DATA_SIZE = 2). */
export declare const SECTOR_DATA_SIZE = 2;
/** Expected size of SYSTEMS.INFOS in bytes. */
export declare const SYSTEM_INFOS_SIZE: number;
/** Canonical SDK resource slots; the current game stores the first 16. */
export declare const RESOURCE_COUNT = 19;
import { SECTOR_TYPES, PLANET_TYPES, type DatabaseProfile, type SectorType, type PlanetType } from './DatabaseProfile.js';
export { SECTOR_TYPES, PLANET_TYPES, type SectorType, type PlanetType };
/**
 * Maps 16 current resource indices plus three historical extended slots to item IDs.
 * Source: ElementKeyMap.java static initializer.
 */
export declare const RESOURCE_ITEM_IDS: ReadonlyArray<{
    index: number;
    id: number;
    name: string;
}>;
/**
 * Describes the SectorInfo data shape used by StarMade database object parsing.
 */
export interface SectorInfo {
    /** Local X coordinate within the system (0–15). */
    x: number;
    /** Local Y coordinate within the system (0–15). */
    y: number;
    /** Local Z coordinate within the system (0–15). */
    z: number;
    /** Linear index within the system grid. */
    index: number;
    /** Sector type ordinal. */
    sectorTypeOrdinal: number;
    /** Resolved sector type name. */
    sectorType: SectorType | 'UNKNOWN';
    /** Second byte — interpretation depends on sectorType. For PLANET: PlanetType ordinal. */
    metadata: number;
    /** Resolved metadata name (planet type if sectorType is PLANET, undefined otherwise). */
    planetType?: PlanetType | 'UNKNOWN';
}
/**
 * Decodes `SYSTEMS.INFOS` (VARBINARY 8192 bytes).
 *
 * Returns only non-VOID sectors by default; options select includeVoid and the explicit profile.
 * Returns empty array for absent/empty input; malformed lengths throw.
 */
export declare function decodeSystemInfos(data: Buffer | Uint8Array | null | undefined, options?: {
    includeVoid?: boolean;
    profile?: DatabaseProfile;
}): SectorInfo[];
/**
 * Encodes a system infos grid back to VARBINARY bytes.
 *
 * Produces a full 8192-byte buffer initialized to the selected profile's VOID ordinal.
 * Entries in the list overwrite their corresponding positions.
 * Entries not in the list remain VOID.
 */
export declare function encodeSystemInfos(entries: SectorInfo[], profile?: DatabaseProfile): Buffer;
/**
 * Describes the SystemResource data shape used by StarMade database object parsing.
 */
export interface SystemResource {
    /** Resource array index (0–18). */
    index: number;
    /** StarMade item ID. */
    itemId: number;
    /** Resource name. */
    name: string;
    /** Density byte (0 = absent). */
    density: number;
}
/**
 * Decodes `SYSTEMS.RESOURCES` (16-byte current or 19-byte extended cells).
 *
 * Returns only resources with density > 0 by default.
 * Returns empty array for absent/empty input; malformed lengths throw.
 */
export declare function decodeSystemResources(data: Buffer | Uint8Array | null | undefined, options?: {
    includeAbsent?: boolean;
}): SystemResource[];
/**
 * Encodes densities to 16 bytes by default; explicit 19-byte output is supported and lossy writes throw.
 */
export declare function encodeSystemResources(resources: SystemResource[], resourceSize?: 16 | 19): Buffer;
/**
 * Helper: convert a flat index to (x, y, z) local coordinates.
 */
export declare function systemIndexToCoords(index: number): {
    x: number;
    y: number;
    z: number;
};
/**
 * Helper: convert (x, y, z) local coordinates to a flat index.
 */
export declare function systemCoordsToIndex(x: number, y: number, z: number): number;
