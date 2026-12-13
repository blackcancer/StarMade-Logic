/** @fileoverview Immutable spawn records retaining source names, optional slots and opaque extensions. */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
import { TagModelFile } from '../../core/TagModelFile.js';
import type { Vector3f } from '../../types/Vectors.js';
import { SectorPosition } from './Transform.js';
/** Editable coordinates and identity of one spawn point. */
export interface SpawnPointChanges {
    entityUID: string;
    sector: SectorPosition;
    localX: number;
    localY: number;
    localZ: number;
    gravX: number;
    gravY: number;
    gravZ: number;
    absolutePosBackup: Vector3f;
}
/** A spawn point, including its optional backup position and all unknown source fields. */
export declare class SpawnPoint {
    #private;
    readonly entityUID: string;
    readonly sector: SectorPosition;
    readonly localX: number;
    readonly localY: number;
    readonly localZ: number;
    readonly gravX: number;
    readonly gravY: number;
    readonly gravZ: number;
    /** Creates a four-field legacy-compatible point; source parsing retains any optional backup. */
    constructor(entityUID: string, sector: SectorPosition, localX: number, localY: number, localZ: number, gravX: number, gravY: number, gravZ: number, options?: TagReadOptions, source?: TagModelFile);
    static readonly ZERO: SpawnPoint;
    /** Strictly parses a point and snapshots its entire bounded source tree. */
    static fromTag(tag: Tag, options?: TagReadOptions): SpawnPoint;
    /** Detached optional backup position; its absence is distinct from the zero vector. */
    get absolutePosBackup(): Vector3f | null;
    /** Returns the complete detached source, including names and extensions. */
    toTag(): Tag;
    /** Changes only supplied point fields and retains the backup and unknown suffix. */
    with(changes: Partial<SpawnPointChanges>): SpawnPoint;
    /** Diagnostic representation. */
    toString(): string;
}
/** Supported persisted player spawn edits; null writes the actual BYTE-zero absence marker. */
export interface PlayerSpawnDataChanges {
    deathSpawn: SpawnPoint;
    logoutSpawn: SpawnPoint;
    preSpecialSector: SectorPosition | null;
    preSpecialOrigin: Vector3f | null;
}
/** PlayerStateSpawnData schema: Java writes version 1 but reads the BYTE without dispatching on its value. */
export declare class PlayerSpawnData {
    #private;
    readonly version: number;
    readonly deathSpawn: SpawnPoint;
    readonly logoutSpawn: SpawnPoint;
    readonly preSpecialSector: SectorPosition | null;
    readonly preSpecialOriginX: number;
    readonly preSpecialOriginY: number;
    readonly preSpecialOriginZ: number;
    /** Creates a complete five-slot record; reading older sparse records preserves their original layout. */
    constructor(version: number, deathSpawn: SpawnPoint, logoutSpawn: SpawnPoint, preSpecialSector?: SectorPosition | null, preSpecialOriginX?: number, preSpecialOriginY?: number, preSpecialOriginZ?: number, options?: TagReadOptions, source?: TagModelFile);
    static readonly EMPTY: PlayerSpawnData;
    /** Reads the common schema while retaining the uninterpreted source version byte and extensions. */
    static fromTag(tag: Tag, options?: TagReadOptions): PlayerSpawnData;
    /** Distinguishes a missing pre-special origin from an explicitly stored zero vector. */
    get preSpecialOrigin(): Vector3f | null;
    /** Returns the complete detached source tree. */
    toTag(): Tag;
    /** Preserves the original version, point extensions, nullable representations and unrelated slots. */
    with(changes: Partial<PlayerSpawnDataChanges>): PlayerSpawnData;
    /** Changes the death point while preserving the complete player spawn container. */
    withDeathSpawn(spawn: SpawnPoint): PlayerSpawnData;
    /** Changes the logout point while preserving the complete player spawn container. */
    withLogoutSpawn(spawn: SpawnPoint): PlayerSpawnData;
    /** Diagnostic representation. */
    toString(): string;
}
/** Fields persisted by SpawnMarker, excluding any game-side spawn decisions. */
export interface SpawnMarkerChanges {
    lastSpawned: bigint;
    sectorX: number;
    sectorY: number;
    sectorZ: number;
    spawner: Tag;
}
/** Marker retaining the complete DefaultSpawner payload and opaque suffix. */
export declare class SpawnMarker {
    #private;
    readonly lastSpawned: bigint;
    readonly sectorX: number;
    readonly sectorY: number;
    readonly sectorZ: number;
    /** Creates a marker with the actual empty DefaultSpawner, or a caller-supplied complete payload. */
    constructor(lastSpawned: bigint, sectorX: number, sectorY: number, sectorZ: number, spawner?: Tag, options?: TagReadOptions, source?: TagModelFile);
    /** Parses a strict marker tuple without dropping its spawner or extensions. */
    static fromTag(tag: Tag, options?: TagReadOptions): SpawnMarker;
    /** Detached spawner metadata, including all condition and component payloads. */
    get spawner(): Tag;
    /** Complete detached marker tree. */
    toTag(): Tag;
    /** Updates only supplied fields, preserving source names and opaque metadata. */
    with(changes: Partial<SpawnMarkerChanges>): SpawnMarker;
    /** Diagnostic representation. */
    toString(): string;
}
/** Immutable ordered marker list retaining container and list names plus container extensions. */
export declare class SpawnController {
    #private;
    /** Copies and validates each marker and the bounded complete source tree. */
    constructor(markers: readonly SpawnMarker[], options?: TagReadOptions, source?: TagModelFile);
    static readonly EMPTY: SpawnController;
    /** Reads all markers strictly; a corrupt element is never silently removed. */
    static fromTag(tag: Tag, options?: TagReadOptions): SpawnController;
    /** Detached list of immutable marker values. */
    get markers(): SpawnMarker[];
    /** Returns the complete detached source tree. */
    toTag(): Tag;
    /** Replaces the ordered list while retaining its wrapper name and all container extensions. */
    withMarkers(markers: readonly SpawnMarker[]): SpawnController;
    /** Appends a validated immutable marker. */
    addMarker(marker: SpawnMarker): SpawnController;
    /** Diagnostic representation. */
    toString(): string;
}
