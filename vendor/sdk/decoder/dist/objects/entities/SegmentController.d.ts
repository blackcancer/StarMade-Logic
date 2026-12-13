/**
 * @fileoverview Segment Controller
 *
 * Defines high-level StarMade entity classes with typed fields and immutable update helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * SegmentController — base class for Ship, SpaceStation, Shop, Planet, FloatingRock.
 *
 * Port of SegmentController.fromTagStructure() Java.
 *
 * Complete subTag map[N] :
 *   [0]  STRING  uniqueId
 *   [1]  VECTOR3i minPos
 *   [2]  VECTOR3i maxPos
 *   [3]  STRUCT  dockingController  → DockingState
 *   [4]  STRUCT  controlElementMap → ControlElementMapper (SERIALIZABLE id=0)
 *   [5]  STRING  realName
 *   [6]  STRUCT  "transformable"   → GameEntity fields
 *   [7]  STRUCT  "container"       → ManagerContainer (si ManagedSegmentController)
 *   [8]  INT     creatorId
 *   [9]  STRING  spawner
 *   [10] STRING  lastModifier
 *   [11] LONG    seed
 *   [12] BYTE    touched
 *   [13] STRUCT  extraTag (opaque)
 *   [14] STRUCT  npcData (opaque)
 *   [15] STRUCT|BYTE textBlocks/scrap
 *   [16] BYTE    vulnerable
 *   [17] BYTE    minable
 *   [18] BYTE    factionRights
 *   [19] STRUCT  railTag (opaque)
 *   [20] INT     nonEmptySegments
 *   [21] STRUCT  hpController → HpState
 *   [22] ...     overheatingTag (opaque)
 *   [23] BYTE    oldPowerFlag
 *   [24] STRUCT  blueprintInfo [STRING path, STRING id]
 *   [25] STRING  currentOwner
 *   [26] STRING  lastDockerPlayer
 *   [27..31] optionnels (classification, itemsToSpawn, etc.)
 *   [32] LONG    lastAsked
 *   [33] LONG    lastAllowed
 *   [34] BYTE    usedOldPower
 *   [35] INT     oldPowerBlocks
 *   [36] SERIALIZABLE blockKillRecorder (optionnel, ManagedUsable)
 *   [37] LONG    lastEditBlocks
 *   [38] LONG    lastDamageTaken
 *   [39] LONG    lastAdminCheckFlag
 *   [40] BYTE    tagVersion
 *   [41] STRUCT  quarterManager (optionnel)
 */
import { Tag } from '../../core/Tag.js';
import { type TagReadOptions } from '../../core/TagParser.js';
import { TagModelFile } from '../../core/TagModelFile.js';
import { GameEntity } from './GameEntity.js';
import { SectorPosition, EntityTransform } from '../components/Transform.js';
import { SpawnController } from '../components/SpawnData.js';
import { DockingState } from '../components/DockingState.js';
import { HpState } from '../components/HpState.js';
import { TextBlocks } from '../components/TextBlocks.js';
import { ManagerContainer } from '../components/ManagerContainer.js';
import { ControlElementMapper } from '../Serializables.js';
import { type EntityField } from '../EntityFieldView.js';
import { BlueprintInfo, CoreTimerState, ItemsToSpawnWith, NpcDataState, QuarterManagerState, RailControllerState } from '../EntitySlotObjects.js';
/** Locates a positional controller tuple and rejects ambiguous wrappers. */
export declare function segmentControllerIndex(root: Tag): number;
/**
 * Describes the BlockBounds data shape used by high-level StarMade entity modelling.
 */
export interface BlockBounds {
    minX: number;
    minY: number;
    minZ: number;
    maxX: number;
    maxY: number;
    maxZ: number;
}
/**
 * Represents the SegmentController model used by high-level StarMade entity modelling.
 */
export declare abstract class SegmentController extends GameEntity {
    readonly uniqueId: string;
    readonly realName: string;
    readonly bounds: BlockBounds;
    readonly dockingState: DockingState;
    readonly controlElementMap: ControlElementMapper;
    readonly managerContainer: ManagerContainer | null;
    readonly creatorId: number;
    readonly spawner: string;
    readonly lastModifier: string;
    readonly seed: bigint;
    readonly nonEmptySegments: number;
    readonly hpState: HpState;
    readonly textBlocks: TextBlocks;
    readonly scrap: boolean;
    readonly vulnerable: boolean;
    readonly minable: boolean;
    readonly factionRights: number;
    readonly currentOwner: string;
    readonly lastDockerPlayer: string;
    readonly lastEditBlocks: bigint;
    readonly lastDamageTaken: bigint;
    readonly tagVersion: number;
    protected readonly sourceFile: TagModelFile;
    /** Detached controller slots, separate from any enclosing Shop/SpaceStation wrapper. */
    protected get _rootChildren(): Tag[];
    /**
     * Creates a SegmentController instance.
     *
     * @param mass - Input value for the constructor operation.
     * @param transform - Input value for the constructor operation.
     * @param sectorPosition - Input value for the constructor operation.
     * @param factionId - Input value for the constructor operation.
     * @param owner - Input value for the constructor operation.
     * @param spawnController - Input value for the constructor operation.
     * @param _transformableChildren - Input value for the constructor operation.
     * @param uniqueId - Input value for the constructor operation.
     * @param realName - Input value for the constructor operation.
     * @param bounds - Input value for the constructor operation.
     * @param dockingState - Input value for the constructor operation.
     * @param controlElementMap - Input value for the constructor operation.
     * @param managerContainer - Input value for the constructor operation.
     * @param creatorId - Input value for the constructor operation.
     * @param spawner - Input value for the constructor operation.
     * @param lastModifier - Input value for the constructor operation.
     * @param seed - Input value for the constructor operation.
     * @param nonEmptySegments - Input value for the constructor operation.
     * @param hpState - Input value for the constructor operation.
     * @param textBlocks - Input value for the constructor operation.
     * @param scrap - Input value for the constructor operation.
     * @param vulnerable - Input value for the constructor operation.
     * @param minable - Input value for the constructor operation.
     * @param factionRights - Input value for the constructor operation.
     * @param currentOwner - Input value for the constructor operation.
     * @param lastDockerPlayer - Input value for the constructor operation.
     * @param lastEditBlocks - Input value for the constructor operation.
     * @param lastDamageTaken - Input value for the constructor operation.
     * @param tagVersion - Input value for the constructor operation.
     * @param _rootChildren - Input value for the constructor operation.
     */
    protected constructor(mass: number, transform: EntityTransform, sectorPosition: SectorPosition, factionId: number, owner: string, spawnController: SpawnController, _transformableChildren: Tag[], uniqueId: string, realName: string, bounds: BlockBounds, dockingState: DockingState, controlElementMap: ControlElementMapper, managerContainer: ManagerContainer | null, creatorId: number, spawner: string, lastModifier: string, seed: bigint, nonEmptySegments: number, hpState: HpState, textBlocks: TextBlocks, scrap: boolean, vulnerable: boolean, minable: boolean, factionRights: number, currentOwner: string, lastDockerPlayer: string, lastEditBlocks: bigint, lastDamageTaken: bigint, tagVersion: number, 
    /** Original root Tag — for faithful round-tripping of opaque fields */
    rootChildren: Tag[], options: TagReadOptions, source: TagModelFile);
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected abstract _clone(overrides: Partial<{
        mass: number;
        transform: EntityTransform;
        sectorPosition: SectorPosition;
        factionId: number;
        owner: string;
        spawnController: SpawnController;
        realName: string;
        vulnerable: boolean;
        minable: boolean;
        scrap: boolean;
        factionRights: number;
        seed: bigint;
        spawner: string;
        lastModifier: string;
        creatorId: number;
        uniqueId: string;
        bounds: BlockBounds;
        nonEmptySegments: number;
        currentOwner: string;
        lastDockerPlayer: string;
        lastEditBlocks: bigint;
        lastDamageTaken: bigint;
        tagVersion: number;
        managerContainer: ManagerContainer | null;
        rootChildren: Tag[];
    }>): this;
    /**
     * Reports whether isDocked is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isDocked(): boolean;
    /**
     * Reports whether isAlive is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get isAlive(): boolean;
    /**
     * Handles the hpPercent operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hpPercent(): number;
    /** StarMade-Open SegmentController slot view, without raw Tag exposure. */
    get fields(): readonly EntityField<this>[];
    /**
     * Returns Field.
     *
     * @param key - Input value for the getField operation.
     * @returns The computed StarMade-Decoder value.
     */
    getField(key: string): EntityField<this> | null;
    /**
     * Handles the extraTagDataField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get extraTagDataField(): EntityField<this> | null;
    /**
     * Handles the npcDataField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get npcDataField(): EntityField<this> | null;
    /**
     * Handles the railControllerField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get railControllerField(): EntityField<this> | null;
    /**
     * Handles the coreTimerField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get coreTimerField(): EntityField<this> | null;
    /**
     * Handles the blueprintInfoField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get blueprintInfoField(): EntityField<this> | null;
    /**
     * Handles the itemsToSpawnWithField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get itemsToSpawnWithField(): EntityField<this> | null;
    /**
     * Handles the blockKillRecorderField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get blockKillRecorderField(): EntityField<this> | null;
    /**
     * Handles the quarterManagerField operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get quarterManagerField(): EntityField<this> | null;
    /**
     * Handles the npcData operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get npcData(): NpcDataState;
    /**
     * Handles the railController operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get railController(): RailControllerState;
    /**
     * Handles the coreTimer operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get coreTimer(): CoreTimerState;
    /**
     * Handles the blueprintInfo operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get blueprintInfo(): BlueprintInfo;
    /**
     * Handles the itemsToSpawnWith operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get itemsToSpawnWith(): ItemsToSpawnWith;
    /**
     * Handles the quarterManager operation used by high-level StarMade entity modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get quarterManager(): QuarterManagerState;
    /** Changes the internal unique id stored in tag field [0]. */
    withUniqueId(uniqueId: string): this;
    /** Changes the block bounding box stored in tag fields [1] and [2]. */
    withBounds(bounds: BlockBounds): this;
    /** Changes the displayed real name (visible in-game, stored in tag field [5]). */
    withRealName(realName: string): this;
    /** Sets the entity vulnerability flag. */
    withVulnerable(vulnerable: boolean): this;
    /** Sets the entity minability flag. */
    withMinable(minable: boolean): this;
    /** Sets the scrap flag (used for debris/wreckage). */
    withScrap(scrap: boolean): this;
    /** Sets the faction rights flags. */
    withFactionRights(factionRights: number): this;
    /** Sets the entity seed (used for procedural generation). */
    withSeed(seed: bigint): this;
    /** Sets the spawner UID (entity that originally spawned this). */
    withSpawner(spawner: string): this;
    /** Sets the last modifier player name. */
    withLastModifier(lastModifier: string): this;
    /** Sets the creator DB ID. */
    withCreatorId(creatorId: number): this;
    /**
     * Returns a copy updated with NonEmptySegments.
     *
     * @param nonEmptySegments - Input value for the withNonEmptySegments operation.
     * @returns The computed StarMade-Decoder value.
     */
    withNonEmptySegments(nonEmptySegments: number): this;
    /**
     * Returns a copy updated with CurrentOwner.
     *
     * @param currentOwner - Input value for the withCurrentOwner operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCurrentOwner(currentOwner: string): this;
    /**
     * Returns a copy updated with LastDockerPlayer.
     *
     * @param lastDockerPlayer - Input value for the withLastDockerPlayer operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastDockerPlayer(lastDockerPlayer: string): this;
    /**
     * Returns a copy updated with LastEditBlocks.
     *
     * @param lastEditBlocks - Input value for the withLastEditBlocks operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastEditBlocks(lastEditBlocks: bigint): this;
    /**
     * Returns a copy updated with LastDamageTaken.
     *
     * @param lastDamageTaken - Input value for the withLastDamageTaken operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastDamageTaken(lastDamageTaken: bigint): this;
    /**
     * Returns a copy updated with TagVersion.
     *
     * @param tagVersion - Input value for the withTagVersion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withTagVersion(tagVersion: number): this;
    /**
     * Returns a copy updated with ManagerContainer.
     *
     * @param managerContainer - Input value for the withManagerContainer operation.
     * @returns The computed StarMade-Decoder value.
     */
    withManagerContainer(managerContainer: ManagerContainer | null): this;
    /**
     * Returns a copy updated with NpcData.
     *
     * @param npcData - Input value for the withNpcData operation.
     * @returns The computed StarMade-Decoder value.
     */
    withNpcData(npcData: NpcDataState): this;
    /**
     * Returns a copy updated with RailController.
     *
     * @param railController - Input value for the withRailController operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailController(railController: RailControllerState): this;
    /**
     * Returns a copy updated with CoreTimer.
     *
     * @param coreTimer - Input value for the withCoreTimer operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCoreTimer(coreTimer: CoreTimerState): this;
    /**
     * Returns a copy updated with BlueprintInfo.
     *
     * @param blueprintInfo - Input value for the withBlueprintInfo operation.
     * @returns The computed StarMade-Decoder value.
     */
    withBlueprintInfo(blueprintInfo: BlueprintInfo): this;
    /**
     * Returns a copy updated with ItemsToSpawnWith.
     *
     * @param itemsToSpawnWith - Input value for the withItemsToSpawnWith operation.
     * @returns The computed StarMade-Decoder value.
     */
    withItemsToSpawnWith(itemsToSpawnWith: ItemsToSpawnWith): this;
    /**
     * Returns a copy updated with QuarterManager.
     *
     * @param quarterManager - Input value for the withQuarterManager operation.
     * @returns The computed StarMade-Decoder value.
     */
    withQuarterManager(quarterManager: QuarterManagerState): this;
    /**
     * Returns a copy updated with RootChild.
     *
     * @param index - Input value for the _withRootChild operation.
     * @param tag - Input value for the _withRootChild operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _withRootChild;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /** Writes the complete retained file envelope rather than regenerating unrelated component fields. */
    toBuffer(): Buffer;
    /**
     * Parses input data for high-level StarMade entity modelling.
     *
     * @param root - Input value for the _parse operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected static _parse(root: Tag, options?: TagReadOptions): {
        mass: number;
        transform: EntityTransform;
        sectorPosition: SectorPosition;
        factionId: number;
        owner: string;
        spawnController: SpawnController;
        transformableChildren: Tag[];
        uniqueId: string;
        realName: string;
        bounds: BlockBounds;
        dockingState: DockingState;
        controlElementMap: ControlElementMapper;
        managerContainer: ManagerContainer | null;
        creatorId: number;
        spawner: string;
        lastModifier: string;
        seed: bigint;
        nonEmptySegments: number;
        hpState: HpState;
        textBlocks: TextBlocks;
        scrap: boolean;
        vulnerable: boolean;
        minable: boolean;
        factionRights: number;
        currentOwner: string;
        lastDockerPlayer: string;
        lastEditBlocks: bigint;
        lastDamageTaken: bigint;
        tagVersion: number;
        rootChildren: Tag[];
    };
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
