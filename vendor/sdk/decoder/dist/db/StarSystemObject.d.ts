/**
 * @fileoverview StarSystem business object
 *
 * High-level wrapper around SYSTEMS.INFOS (VARBINARY 8192) and
 * SYSTEMS.RESOURCES (16 current / 19 extended bytes).
 *
 * Models the star system grid and resource densities, matching the
 * StellarSystem / VoidSystem pattern from Java.
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import { type DatabaseProfile } from './DatabaseProfile.js';
import { SYSTEM_SIZE, SYSTEM_INFOS_SIZE, RESOURCE_COUNT, SECTOR_TYPES, PLANET_TYPES, RESOURCE_ITEM_IDS, type SectorInfo, type SectorType, type PlanetType, type SystemResource } from './SystemDb.js';
export { SYSTEM_SIZE, SYSTEM_INFOS_SIZE, RESOURCE_COUNT, SECTOR_TYPES, PLANET_TYPES, RESOURCE_ITEM_IDS, type SectorInfo, type SectorType, type PlanetType, type SystemResource, };
/**
 * Represents the StarSystem model used by StarMade database object parsing.
 */
export declare class StarSystem {
    #private;
    /** Explicit grid ordinal contract retained across edits. */
    readonly profile: DatabaseProfile;
    /** Detached sector view; VOID entries are hidden unless includeVoid was requested. */
    get sectors(): ReadonlyArray<SectorInfo>;
    /** Detached canonical densities in index order (0–18); missing cells expose an empty array. */
    get resources(): ReadonlyArray<SystemResource>;
    /**
     * Creates a StarSystem instance.
     *
     * @param sectors - Input value for the constructor operation.
     * @param resources - Decoded densities. @param profile Explicit grid ordinal contract.
     */
    private constructor();
    /**
     * Decodes both cells using options.profile (current by default); missing resources remain absent.
     * Returns null for absent/empty INFOS; malformed cells throw.
     */
    static fromBytes(infos: Buffer | Uint8Array | null | undefined, resources: Buffer | Uint8Array | null | undefined, options?: {
        includeVoid?: boolean;
        profile?: DatabaseProfile;
    }): StarSystem | null;
    /** Creates a fully-VOID system using the selected profile; resource cells are initially absent. */
    static empty(profile?: DatabaseProfile): StarSystem;
    /** Returns the sector info at local (x, y, z), or undefined if VOID/absent. */
    getSector(x: number, y: number, z: number): SectorInfo | undefined;
    /** Returns the sector info at a flat index, or undefined if VOID/absent. */
    getSectorByIndex(index: number): SectorInfo | undefined;
    /** All sectors of a given type. */
    bySectorType(type: SectorType): SectorInfo[];
    /**
     * Handles the sunSectors operation used by StarMade database object parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get sunSectors(): SectorInfo[];
    /**
     * Handles the planets operation used by StarMade database object parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get planets(): SectorInfo[];
    /**
     * Handles the gasPlanets operation used by StarMade database object parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get gasPlanets(): SectorInfo[];
    /**
     * Handles the asteroidFields operation used by StarMade database object parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get asteroidFields(): SectorInfo[];
    /**
     * Handles the stations operation used by StarMade database object parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get stations(): SectorInfo[];
    /** Resource density by index (0–18). 0 = absent. */
    getResourceDensity(index: number): number;
    /** Resource density by item ID. */
    getResourceDensityById(itemId: number): number;
    /** All resources with density > 0. */
    get presentResources(): SystemResource[];
    /**
     * Sets the sector info at (x, y, z).
     * Replaces if already present; adds otherwise.
     */
    withSector(info: SectorInfo): StarSystem;
    /**
     * Convenience: set a sector type at (x, y, z) with optional metadata.
     */
    withSectorType(x: number, y: number, z: number, type: SectorType, metadata?: number): StarSystem;
    /** Clears a sector to VOID. */
    withoutSector(x: number, y: number, z: number): StarSystem;
    /** Sets the density of a resource by index. */
    withResourceDensity(index: number, density: number): StarSystem;
    /** Sets the density of a resource by item ID. */
    withResourceDensityById(itemId: number, density: number): StarSystem;
    /** Encodes to SYSTEMS.INFOS bytes (8192 bytes, VOID-filled). */
    infosToBytes(): Buffer;
    /** Encode 16 current bytes or an explicit 19-byte extended cell; reject lossy conversion. */
    resourcesToBytes(resourceSize?: 16 | 19): Buffer;
    /** Complete detached JSON projection, including VOID metadata hidden by the sector view. */
    toJSON(): {
        sectors: SectorInfo[];
        resources: ReadonlyArray<SystemResource>;
    };
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
