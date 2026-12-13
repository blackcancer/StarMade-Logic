/**
 * @fileoverview Segment Controller Manager Container
 *
 * Represents manager-container state, inventories, power, shields, text blocks, slot assignments, and relevant block-count metadata.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * ManagerContainer stores module state for manageable entities such as ships,
 * space stations, and planets.
 *
 * Port of the Java ManagerContainer.fromTagStructure() / toTagStructure() logic.
 *
 * Tag structure ("container"):
 *   STRUCT "container" [
 *     [0]  STRUCT inventories       ← inventories (kind, position, payload)
 *     [1]  INT    "shipMan0"         ← distance tag (unused)
 *     [2]  STRUCT|BYTE powerTag      ← PowerState for PowerManagerInterface
 *     [3]  DOUBLE|STRUCT shieldTag   ← initialShields or ShieldLocalAddOn
 *     [4]  STRUCT extraTag           ← opaque extra data
 *     [5]  STRUCT actStateTag        ← activation states
 *     [6]  STRUCT texts              ← TextBlocks
 *     [7]  STRUCT relevantECM        ← relevant block ElementCountMap
 *     [8]  STRUCT warpGateInfo       ← warp-gate metadata
 *     [9]  STRUCT moduleTag          ← opaque module data
 *     [10] STRUCT aiTag              ← AI configuration
 *     [11] STRUCT slotAssignment     ← SlotAssignment
 *     [12] STRUCT raceGateInfo       ← opaque race-gate metadata
 *     [13] STRUCT unloadedDummies    ← opaque unloaded entity data
 *     [14] STRUCT moduleExplosions   ← opaque module explosion data
 *     [15] STRUCT powerReactorTag    ← independent opaque PowerInterface reactor tree
 *     [16] BYTE   pullPermission
 *     FINISH
 *   ]
 */
import { Tag } from '../../core/Tag.js';
import { Inventory } from './Inventory.js';
import { InventoryLocation } from './InventoryLocation.js';
import { type TagReadOptions } from '../../core/TagParser.js';
import type { BlockPosition } from '../ElementPosition.js';
import { TextBlocks } from './TextBlocks.js';
import { SlotAssignment } from './SlotAssignment.js';
import { PowerState } from './PowerAndThrust.js';
import { ElementCountMap } from '../Serializables.js';
import { type EntityField } from '../EntityFieldView.js';
import { EntSlotObject, AiConfigurationState, ManagerModulesState, ModDataState, ModuleExplosionsState, RaceGateInfo, UnloadedDummiesState, WarpGateInfo } from '../EntitySlotObjects.js';
/**
 * Enumerates PullPermission values used by high-level entity component modelling.
 */
export declare enum PullPermission {
    ALL = 0,
    SELF = 1,
    NONE = 2
}
/**
 * Represents the ManagerContainer model used by high-level entity component modelling.
 */
export declare class ManagerContainer {
    /** Initial shield value. */
    readonly initialShields: number;
    /** PowerAddOn in slot 2, separate from the PowerInterface reactor tree in slot 15. */
    readonly powerState: PowerState;
    /** Text blocks from panels and screens. */
    readonly texts: TextBlocks;
    /** Control slot assignments. */
    readonly slotAssignment: SlotAssignment;
    /** Pull permission (0=all, 1=self, 2=none). */
    readonly pullPermission: PullPermission;
    /** Internal StarMade-Open container slots preserved for faithful round-trip serialization. */
    private readonly _children;
    private readonly options;
    private readonly inventoryByKind;
    /**
     * Creates a ManagerContainer instance.
     *
     * @param inventories - Input value for the constructor operation.
     * @param initialShields - Input value for the constructor operation.
     * @param powerState - Input value for the constructor operation.
     * @param texts - Input value for the constructor operation.
     * @param slotAssignment - Input value for the constructor operation.
     * @param pullPermission - Input value for the constructor operation.
     * @param _children - Input value for the constructor operation.
     */
    constructor(
    /** Legacy kind-keyed view; use inventoryEntries for all positions (kind 3=stash, 1=credits converter). */
    inventories: ReadonlyMap<number, Inventory>, 
    /** Initial shield value. */
    initialShields: number, 
    /** PowerAddOn in slot 2, separate from the PowerInterface reactor tree in slot 15. */
    powerState: PowerState, 
    /** Text blocks from panels and screens. */
    texts: TextBlocks, 
    /** Control slot assignments. */
    slotAssignment: SlotAssignment, 
    /** Pull permission (0=all, 1=self, 2=none). */
    pullPermission: PullPermission, 
    /** Internal StarMade-Open container slots preserved for faithful round-trip serialization. */
    _children: Tag[], options?: TagReadOptions);
    /** Detached legacy kind-keyed view; inventoryEntries is the complete collection keyed by position. */
    get inventories(): ReadonlyMap<number, Inventory>;
    static readonly EMPTY: ManagerContainer;
    /**
     * Creates a value from Tag.
     *
     * @param tag - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(tag: Tag, options?: TagReadOptions): ManagerContainer;
    /**
     * Returns an unambiguous legacy kind match.
     * @deprecated Use getInventoryAt(position) to address the complete collection.
     *
     * @param type - Input value for the getInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    getInventory(type?: number): Inventory;
    /** Complete position-indexed inventories; malformed or duplicate positions fail explicitly. */
    get inventoryEntries(): readonly InventoryLocation[];
    /** Builds the immutable position index once; repeated lookups are constant time. */
    private inventoryLocations;
    /** Looks up an inventory by its actual block position, without conflating inventories of one kind. */
    getInventoryAt(position: BlockPosition): Inventory | undefined;
    /** Edits one location and preserves its wrapper metadata; new inventories default to stash kind 3. */
    withInventoryAt(position: BlockPosition, inventory: Inventory, kind?: number): ManagerContainer;
    /** Removes exactly one position, leaving other inventories and manager fields intact. */
    withoutInventoryAt(position: BlockPosition): ManagerContainer;
    /**
     * Legacy kind alias.
     * @deprecated Use getInventoryAt(position); kinds are not unique inventory identities.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get mainInventory(): Inventory;
    /**
     * Legacy kind alias.
     * @deprecated Use getInventoryAt(position); kinds are not unique inventory identities.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get capsuleInventory(): Inventory;
    /**
     * Legacy kind alias.
     * @deprecated Use getInventoryAt(position); kinds are not unique inventory identities.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get microInventory(): Inventory;
    /**
     * Legacy kind alias.
     * @deprecated Use getInventoryAt(position); kinds are not unique inventory identities.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get macroInventory(): Inventory;
    /** StarMade-Open ManagerContainer slot view, without raw Tag exposure. */
    get fields(): readonly EntityField<ManagerContainer>[];
    /**
     * Returns Field.
     *
     * @param key - Input value for the getField operation.
     * @returns The computed StarMade-Decoder value.
     */
    getField(key: string): EntityField<ManagerContainer> | null;
    /**
     * Handles the warpGateInfo operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get warpGateInfo(): WarpGateInfo;
    /**
     * Handles the modules operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get modules(): ManagerModulesState;
    /**
     * Handles the aiConfiguration operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get aiConfiguration(): AiConfigurationState;
    /**
     * Handles the raceGateInfo operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get raceGateInfo(): RaceGateInfo;
    /**
     * Handles the unloadedDummies operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get unloadedDummies(): UnloadedDummiesState;
    /**
     * Handles the moduleExplosions operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get moduleExplosions(): ModuleExplosionsState;
    /**
     * Handles the modData operation used by high-level entity component modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get modData(): ModDataState;
    /** Complete opaque PowerInterface reactor tree from slot 15, detached from this manager. */
    get powerReactor(): EntSlotObject;
    /** Complete shield storage, including modern local-shield trees and historical scalar values. */
    get shieldAddOn(): EntSlotObject;
    /** Explicitly replaces reactor storage without touching the independent PowerAddOn. */
    withPowerReactor(reactor: EntSlotObject): ManagerContainer;
    /** Explicitly replaces modern shield storage; scalar shields use withInitialShields. */
    withShieldAddOn(shields: EntSlotObject): ManagerContainer;
    /**
     * Relevant ElementCountMap stored at [7] relevantECM, when present.
     * The on-disk format is a STRUCT of [SHORT type, INT count] pairs.
     */
    get relevantElementCountMap(): ElementCountMap | null;
    /**
     * Replaces an existing unambiguous kind; creating an inventory requires an explicit position.
     *
     * @param type - Input value for the withInventory operation.
     * @param inventory - Input value for the withInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInventory(type: number, inventory: Inventory): ManagerContainer;
    /** Reads entry tags while retaining their original names and extension fields. */
    private inventoryTags;
    /** Replaces inventory records and rebuilds both complete and compatibility indices. */
    private replaceInventoryTags;
    /**
     * Returns a copy updated with Power.
     *
     * @param power - Input value for the withPower operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPower(power: PowerState): ManagerContainer;
    /**
     * Returns a copy updated with InitialShields.
     *
     * @param initialShields - Input value for the withInitialShields operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInitialShields(initialShields: number): ManagerContainer;
    /**
     * Returns a copy updated with Texts.
     *
     * @param texts - Input value for the withTexts operation.
     * @returns The computed StarMade-Decoder value.
     */
    withTexts(texts: TextBlocks): ManagerContainer;
    /**
     * Returns a copy updated with SlotAssignment.
     *
     * @param sa - Input value for the withSlotAssignment operation.
     * @returns The computed StarMade-Decoder value.
     */
    withSlotAssignment(sa: SlotAssignment): ManagerContainer;
    /**
     * Returns a copy updated with PullPermission.
     *
     * @param perm - Input value for the withPullPermission operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPullPermission(perm: PullPermission): ManagerContainer;
    /**
     * Returns a copy updated with WarpGateInfo.
     *
     * @param warpGateInfo - Input value for the withWarpGateInfo operation.
     * @returns The computed StarMade-Decoder value.
     */
    withWarpGateInfo(warpGateInfo: WarpGateInfo): ManagerContainer;
    /**
     * Returns a copy updated with Modules.
     *
     * @param modules - Input value for the withModules operation.
     * @returns The computed StarMade-Decoder value.
     */
    withModules(modules: ManagerModulesState): ManagerContainer;
    /**
     * Returns a copy updated with AiConfiguration.
     *
     * @param aiConfiguration - Input value for the withAiConfiguration operation.
     * @returns The computed StarMade-Decoder value.
     */
    withAiConfiguration(aiConfiguration: AiConfigurationState): ManagerContainer;
    /**
     * Returns a copy updated with RaceGateInfo.
     *
     * @param raceGateInfo - Input value for the withRaceGateInfo operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRaceGateInfo(raceGateInfo: RaceGateInfo): ManagerContainer;
    /**
     * Returns a copy updated with UnloadedDummies.
     *
     * @param unloadedDummies - Input value for the withUnloadedDummies operation.
     * @returns The computed StarMade-Decoder value.
     */
    withUnloadedDummies(unloadedDummies: UnloadedDummiesState): ManagerContainer;
    /**
     * Returns a copy updated with ModuleExplosions.
     *
     * @param moduleExplosions - Input value for the withModuleExplosions operation.
     * @returns The computed StarMade-Decoder value.
     */
    withModuleExplosions(moduleExplosions: ModuleExplosionsState): ManagerContainer;
    /**
     * Returns a copy updated with ModData.
     *
     * @param modData - Input value for the withModData operation.
     * @returns The computed StarMade-Decoder value.
     */
    withModData(modData: ModDataState): ManagerContainer;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /** Projects every retained child and current modeled values at their actual storage slots. */
    private fieldsForTag;
    /** Returns one detached complete stored field with this manager's traversal limits. */
    private child;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
    /**
     * Returns a copy updated with Child.
     *
     * @param index - Input value for the _withChild operation.
     * @param tag - Input value for the _withChild operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _withChild;
}
