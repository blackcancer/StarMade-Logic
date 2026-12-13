/**
 * @fileoverview Player State Entity
 *
 * Defines high-level StarMade entity classes with typed fields and immutable update helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * PlayerStateEntity — player state entity (ENTITY_PLAYERSTATE_*.ent)
 *
 * Port of PlayerState.fromTagStructure() Java.
 *
 * struct[N] map:
 *   [0]  LONG   credits
 *   [1]  STRUCT spawnData (PlayerSpawnData)
 *   [2]  STRUCT inventory (Inventory principal)
 *   [3]  VECTOR3i "sector" (optionnel — legacy format)
 *   [4]  VECTOR3f "lspawn" — local logout position
 *   [5]  VECTOR3i "lsector" — sector logout
 *   [6]  STRUCT  factionController [INT factionId, INT rank]
 *   [7]  LONG    lastLogin
 *   [8]  LONG    lastLogout
 *   [9]  STRUCT  ipHistory / pFac
 *   [10] BYTE    hasCreativeMode
 *   [11] STRING  lastEnteredEntity
 *   [12] VECTOR3i testSector
 *   [13] INT     helmetSlot
 *   [14] STRUCT  playerAiManager
 *   [15] VECTOR3i personalSector
 *   [16] STRUCT  factoryInventoryCapsule
 *   [17] STRUCT  factoryInventoryMicro
 *   [18] STRUCT  factoryInventoryMacro
 *   [19] LONG    lastDeathNotSuicide
 *   [21] BYTE    factionPointProtected
 *   [26] STRUCT  ignored list
 *   [27] FLOAT   health
 *   [30] INT     mineAutoArmSecs
 */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
import { TagModelFile } from '../../core/TagModelFile.js';
import { StarMadeEntity } from './StarMadeEntity.js';
import { SectorPosition } from '../components/Transform.js';
import { Inventory } from '../components/Inventory.js';
import { PlayerSpawnData } from '../components/SpawnData.js';
import { type EntityField } from '../EntityFieldView.js';
import { CargoInventoryBlock, IgnoredPlayers, InventoryBackupState, PlayerInfoHistoryList, SavedCoordinates, ScanHistory } from '../EntitySlotObjects.js';
/**
 * Represents the FactionMembership model used by high-level StarMade entity modelling.
 */
export declare class FactionMembership {
    readonly factionId: number;
    readonly suspended: number;
    private readonly file;
    /** The second INT is the persisted suspension state, not a faction role/rank. */
    constructor(factionId: number, suspended: number, options?: TagReadOptions, source?: TagModelFile);
    /** Empty membership with no faction and no suspension. */
    static readonly NONE: FactionMembership;
    /** @deprecated Misnamed legacy alias; this is a suspension state, not a member role. */
    get rank(): number;
    /** Strict positional parsing retains extensions and accepts the historical absent suspension field. */
    static fromTag(tag: Tag, options?: TagReadOptions): FactionMembership;
    /** Updates existing tuple fields while retaining names and unknown extensions. */
    withFaction(factionId: number, suspended: number): FactionMembership;
    /** Complete detached tuple, including its original field names and extensions. */
    toTag(): Tag;
    /** Diagnostic output names the actual suspension value. */
    toString(): string;
}
/**
 * Represents the PlayerStateEntity model used by high-level StarMade entity modelling.
 */
export declare class PlayerStateEntity extends StarMadeEntity {
    private readonly file;
    readonly entityType = "PLAYER_STATE";
    readonly credits: bigint;
    readonly currentSector: SectorPosition | null;
    readonly logoutSector: SectorPosition | null;
    readonly logoutLocalX: number;
    readonly logoutLocalY: number;
    readonly logoutLocalZ: number;
    readonly faction: FactionMembership;
    readonly lastLogin: bigint;
    readonly lastLogout: bigint;
    readonly hasCreativeMode: boolean;
    readonly lastEnteredEntity: string;
    readonly health: number;
    /** Derives fields from the private source; malformed inventory/spawn data is never silently discarded. */
    private constructor();
    /** Detached source for field views and positional updates. */
    private get _rootTag();
    /** Fresh component projection prevents mutations of public component objects from affecting the entity. */
    get spawnData(): PlayerSpawnData;
    /** Complete supported InventoryWire projection; caller mutations never alias retained source data. */
    get inventory(): Inventory;
    /** Optional capsule inventory, decoded strictly when present. */
    get capsuleInventory(): Inventory;
    /** Optional micro inventory, decoded strictly when present. */
    get microInventory(): Inventory;
    /** Optional macro inventory, decoded strictly when present. */
    get macroInventory(): Inventory;
    /** Returns an independent empty inventory only when the legacy slot is absent. */
    private inventoryAt;
    /** StarMade-Open PlayerState slot view, without raw Tag exposure. */
    get fields(): readonly EntityField<PlayerStateEntity>[];
    /**
     * Returns Field.
     *
     * @param key - Input value for the getField operation.
     * @returns The computed StarMade-Decoder value.
     */
    getField(key: string): EntityField<PlayerStateEntity> | null;
    /**
     * Handles the hostHistoryField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hostHistoryField(): EntityField<PlayerStateEntity> | null;
    /**
     * Handles the playerAiManagerField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get playerAiManagerField(): EntityField<PlayerStateEntity> | null;
    /**
     * Handles the scanHistoryField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get scanHistoryField(): EntityField<PlayerStateEntity> | null;
    /**
     * Handles the inventoryBackupField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get inventoryBackupField(): EntityField<PlayerStateEntity> | null;
    /**
     * Saves dCoordinatesField back to StarMade project files.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get savedCoordinatesField(): EntityField<PlayerStateEntity> | null;
    /**
     * Handles the ignoredPlayersField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get ignoredPlayersField(): EntityField<PlayerStateEntity> | null;
    /**
     * Handles the cargoInventoryBlockField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get cargoInventoryBlockField(): EntityField<PlayerStateEntity> | null;
    /**
     * Handles the hostHistory operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hostHistory(): PlayerInfoHistoryList;
    /**
     * Handles the scanHistory operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get scanHistory(): ScanHistory;
    /**
     * Handles the inventoryBackup operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get inventoryBackup(): InventoryBackupState;
    /**
     * Saves dCoordinates back to StarMade project files.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get savedCoordinates(): SavedCoordinates;
    /**
     * Handles the ignoredPlayers operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get ignoredPlayers(): IgnoredPlayers;
    /**
     * Handles the cargoInventoryBlock operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get cargoInventoryBlock(): CargoInventoryBlock;
    /**
     * Returns a copy updated with Credits.
     *
     * @param credits - Input value for the withCredits operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCredits(credits: bigint): PlayerStateEntity;
    /**
     * Returns a copy updated with CreativeMode.
     *
     * @param enabled - Input value for the withCreativeMode operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCreativeMode(enabled: boolean): PlayerStateEntity;
    /**
     * Returns a copy updated with Faction.
     *
     * @param factionId - Input value for the withFaction operation.
     * @param rank - Legacy argument name: this is the persisted suspension value, not a member role.
     * @returns The computed StarMade-Decoder value.
     */
    withFaction(factionId: number, rank?: number): PlayerStateEntity;
    /**
     * Returns a copy updated with Health.
     *
     * @param health - Input value for the withHealth operation.
     * @returns The computed StarMade-Decoder value.
     */
    withHealth(health: number): PlayerStateEntity;
    /**
     * Returns a copy updated with Inventory.
     *
     * @param inventory - Input value for the withInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInventory(inventory: Inventory): PlayerStateEntity;
    /**
     * Returns a copy updated with LastLogin.
     *
     * @param lastLogin - Input value for the withLastLogin operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastLogin(lastLogin: bigint): PlayerStateEntity;
    /**
     * Returns a copy updated with LastLogout.
     *
     * @param lastLogout - Input value for the withLastLogout operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastLogout(lastLogout: bigint): PlayerStateEntity;
    /**
     * Returns a copy updated with HostHistory.
     *
     * @param hostHistory - Input value for the withHostHistory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withHostHistory(hostHistory: PlayerInfoHistoryList): PlayerStateEntity;
    /**
     * Returns a copy updated with LastEnteredEntity.
     *
     * @param lastEnteredEntity - Input value for the withLastEnteredEntity operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastEnteredEntity(lastEnteredEntity: string): PlayerStateEntity;
    /**
     * Returns a copy updated with MineAutoArmSecs.
     *
     * @param mineAutoArmSecs - Input value for the withMineAutoArmSecs operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMineAutoArmSecs(mineAutoArmSecs: number): PlayerStateEntity;
    /**
     * Returns a copy updated with ScanHistory.
     *
     * @param scanHistory - Input value for the withScanHistory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withScanHistory(scanHistory: ScanHistory): PlayerStateEntity;
    /**
     * Returns a copy updated with InventoryBackup.
     *
     * @param inventoryBackup - Input value for the withInventoryBackup operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInventoryBackup(inventoryBackup: InventoryBackupState): PlayerStateEntity;
    /**
     * Returns a copy updated with SavedCoordinates.
     *
     * @param savedCoordinates - Input value for the withSavedCoordinates operation.
     * @returns The computed StarMade-Decoder value.
     */
    withSavedCoordinates(savedCoordinates: SavedCoordinates): PlayerStateEntity;
    /**
     * Returns a copy updated with IgnoredPlayers.
     *
     * @param ignoredPlayers - Input value for the withIgnoredPlayers operation.
     * @returns The computed StarMade-Decoder value.
     */
    withIgnoredPlayers(ignoredPlayers: IgnoredPlayers): PlayerStateEntity;
    /**
     * Returns a copy updated with CargoInventoryBlock.
     *
     * @param cargoInventoryBlock - Input value for the withCargoInventoryBlock operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCargoInventoryBlock(cargoInventoryBlock: CargoInventoryBlock): PlayerStateEntity;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /**
     * Converts this value to Buffer.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toBuffer(): Buffer;
    /**
     * Returns a copy updated with Child.
     *
     * @param index - Input value for the _withChild operation.
     * @param tag - Input value for the _withChild operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _withChild;
    /**
     * Handles the childAt operation used by high-level StarMade entity modelling.
     *
     * @param index - Input value for the _childAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _childAt;
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root: Tag, options?: TagReadOptions): PlayerStateEntity;
    /** Reads the complete file once under shared budgets and preserves its original envelope. */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): PlayerStateEntity;
    /** Validates a revision with the same limits and original compression/version/trailing data. */
    private updated;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
