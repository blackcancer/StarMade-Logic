/**
 * @fileoverview High-level StarMade .ent slot objects
 *
 * These objects wrap the remaining StarMade-Open .ent nested slots that do not
 * deserve to leak raw Tag trees into the public high-level API. Each object keeps
 * the original tag privately for lossless round-trips, while exposing named
 * fields, summaries, and immutable update helpers.
 */
import { TagModelFile } from '../core/TagModelFile.js';
import type { TagReadOptions } from '../core/TagParser.js';
import { Tag } from '../core/Tag.js';
import { ElementCountMap, type BlockCount } from './Serializables.js';
import { Inventory } from './components/Inventory.js';
import { type EntityField, type EntityFieldSchema, type EntityFieldSetterMap } from './EntityFieldView.js';
/**
 * Describes the EntVector3i data shape used by high-level StarMade object modelling.
 */
export interface EntVector3i {
    readonly x: number;
    readonly y: number;
    readonly z: number;
}
/**
 * Describes the EntVector3f data shape used by high-level StarMade object modelling.
 */
export interface EntVector3f {
    readonly x: number;
    readonly y: number;
    readonly z: number;
}
/**
 * Describes the EntVector4f data shape used by high-level StarMade object modelling.
 */
export interface EntVector4f {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly w: number;
}
/**
 * Defines the EntMatrix4f type used by high-level StarMade object modelling.
 */
export type EntMatrix4f = readonly [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number
];
/**
 * Describes the UniqueSegmentPieceValue data shape used by high-level StarMade object modelling.
 */
export interface UniqueSegmentPieceValue {
    readonly version: number;
    readonly entityUid: string;
    readonly position: EntVector3i;
    readonly type: number;
    readonly orientation: number;
    readonly active: boolean;
    readonly hitpoints: number;
}
/**
 * Describes the RailRequestSummary data shape used by high-level StarMade object modelling.
 */
export interface RailRequestSummary {
    readonly disconnect: boolean;
    readonly rail: UniqueSegmentPieceValue | null;
    readonly docked: UniqueSegmentPieceValue | null;
    readonly railDockerPosOnRail: EntVector3i | null;
    readonly railMovingToDockerPosOnRail: EntVector3i | null;
    readonly didRotationInPlace: boolean;
    readonly dockingPermission: number | null;
}
/**
 * Describes the CargoInventoryBlockValue data shape used by high-level StarMade object modelling.
 */
export interface CargoInventoryBlockValue {
    readonly version: number;
    readonly entityUid: string;
    readonly position: EntVector3i;
    readonly type: number;
    readonly orientation: number;
    readonly active: boolean;
    readonly hitpoints: number;
}
/**
 * Describes the ScanEntityData data shape used by high-level StarMade object modelling.
 */
export interface ScanEntityData {
    readonly name: string;
    readonly sector: EntVector3i;
    readonly factionId: number;
    readonly controllerInfo: string;
}
/**
 * Describes the ScanResourceData data shape used by high-level StarMade object modelling.
 */
export interface ScanResourceData {
    readonly name?: string;
    readonly type: string | number;
    readonly sector?: EntVector3i;
    readonly canViewGenerationData?: boolean;
    readonly resourceInfo?: string;
    readonly resourceCaps?: string;
    readonly resourceAmounts?: string;
    readonly resourceQuantity?: number;
}
/**
 * Describes the QuarterSummary data shape used by high-level StarMade object modelling.
 */
export interface QuarterSummary {
    readonly version: number;
    readonly type: number;
    readonly typeName: string;
    readonly min: EntVector3i;
    readonly max: EntVector3i;
    readonly id: number;
    readonly status?: string;
    readonly integrity?: number;
    readonly priority?: number;
    readonly index?: bigint;
    readonly childIds: readonly number[];
    readonly extra: Record<string, unknown> | null;
}
/**
 * Describes the ModuleExplosionSummary data shape used by high-level StarMade object modelling.
 */
export interface ModuleExplosionSummary {
    readonly version: number;
    readonly created: bigint;
    readonly lastExplosion: bigint;
    readonly explosionDelay: bigint;
    readonly moduleId: bigint;
    readonly radius: number;
    readonly damage: number;
    readonly min: EntVector3f | null;
    readonly max: EntVector3f | null;
    readonly explosionPositionCount: number;
    readonly explosionPositions: readonly bigint[];
    readonly chain: boolean;
    readonly cause: number;
}
/**
 * Represents the EntSlotObject model used by high-level StarMade object modelling.
 */
export declare class EntSlotObject {
    readonly kind: string;
    readonly present: boolean;
    readonly tagName: string | null;
    readonly tagType: string;
    readonly childCount: number;
    private readonly _tag;
    /**
     * Creates a EntSlotObject instance.
     *
     * @param kind - Input value for the constructor operation.
     * @param tag - Input value for the constructor operation.
     */
    constructor(kind: string, tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the fields operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get fields(): readonly EntityField<this>[];
    /**
     * Returns Field.
     *
     * @param keyOrIndex - Input value for the getField operation.
     * @returns The computed StarMade-Decoder value.
     */
    getField(keyOrIndex: string | number): EntityField<this> | null;
    /**
     * Returns a copy updated with FieldValue.
     *
     * @param keyOrIndex - Input value for the withFieldValue operation.
     * @param value - Input value for the withFieldValue operation.
     * @returns The computed StarMade-Decoder value.
     */
    withFieldValue(keyOrIndex: string | number, value: unknown): this;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
    /**
     * Returns a copy updated with Tag.
     *
     * @param tag - Input value for the _withTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected _withTag(tag: Tag): this;
    /**
     * Handles the fieldSchema operation used by high-level StarMade object modelling.
     *
     * @param children - Input value for the _fieldSchema operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected _fieldSchema(children: readonly Tag[]): EntityFieldSchema;
    /**
     * Handles the fieldSetters operation used by high-level StarMade object modelling.
     *
     * @param children - Input value for the _fieldSetters operation.
     * @returns The computed StarMade-Decoder value.
     */
    protected _fieldSetters(children: readonly Tag[]): EntityFieldSetterMap<this>;
}
/**
 * Represents the NpcDataState model used by high-level StarMade object modelling.
 */
export declare class NpcDataState extends EntSlotObject {
    /**
     * Creates a NpcDataState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): NpcDataState;
}
/**
 * Represents the UniqueSegmentPieceState model used by high-level StarMade object modelling.
 */
export declare class UniqueSegmentPieceState {
    readonly version: number;
    readonly entityUid: string;
    readonly position: EntVector3i;
    readonly type: number;
    readonly orientation: number;
    readonly active: boolean;
    readonly hitpoints: number;
    private readonly _tag;
    /**
     * Creates a UniqueSegmentPieceState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag: Tag, options?: TagReadOptions);
    /**
     * Creates a value from input data.
     *
     * @param value - Input value for the from operation.
     * @returns The computed StarMade-Decoder value.
     */
    static from(value: UniqueSegmentPieceValue, options?: TagReadOptions): UniqueSegmentPieceState;
    /**
     * Returns a copy updated with EntityUid.
     *
     * @param entityUid - Input value for the withEntityUid operation.
     * @returns The computed StarMade-Decoder value.
     */
    withEntityUid(entityUid: string): UniqueSegmentPieceState;
    /**
     * Returns a copy updated with Position.
     *
     * @param position - Input value for the withPosition operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPosition(position: EntVector3i): UniqueSegmentPieceState;
    /**
     * Returns a copy updated with Type.
     *
     * @param type - Input value for the withType operation.
     * @returns The computed StarMade-Decoder value.
     */
    withType(type: number): UniqueSegmentPieceState;
    /**
     * Returns a copy updated with Orientation.
     *
     * @param orientation - Input value for the withOrientation operation.
     * @returns The computed StarMade-Decoder value.
     */
    withOrientation(orientation: number): UniqueSegmentPieceState;
    /**
     * Returns a copy updated with Active.
     *
     * @param active - Input value for the withActive operation.
     * @returns The computed StarMade-Decoder value.
     */
    withActive(active: boolean): UniqueSegmentPieceState;
    /**
     * Returns a copy updated with Hitpoints.
     *
     * @param hitpoints - Input value for the withHitpoints operation.
     * @returns The computed StarMade-Decoder value.
     */
    withHitpoints(hitpoints: number): UniqueSegmentPieceState;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): UniqueSegmentPieceValue;
}
/**
 * Represents the RailRequestState model used by high-level StarMade object modelling.
 */
export declare class RailRequestState {
    private readonly _tag;
    /**
     * Creates a RailRequestState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the disconnect operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get disconnect(): boolean;
    /**
     * Handles the rail operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get rail(): UniqueSegmentPieceState | null;
    /**
     * Handles the docked operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get docked(): UniqueSegmentPieceState | null;
    /**
     * Handles the turretTransform operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get turretTransform(): EntMatrix4f | null;
    /**
     * Handles the movedTransform operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get movedTransform(): EntMatrix4f | null;
    /**
     * Handles the railDockerPosOnRail operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get railDockerPosOnRail(): EntVector3i | null;
    /**
     * Handles the railMovingLocalAtDockTransform operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get railMovingLocalAtDockTransform(): EntMatrix4f | null;
    /**
     * Handles the railMovingToDockerPosOnRail operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get railMovingToDockerPosOnRail(): EntVector3i | null;
    /**
     * Handles the didRotationInPlace operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get didRotationInPlace(): boolean;
    /**
     * Handles the dockingPermission operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get dockingPermission(): number | null;
    /**
     * Returns a copy updated with Rail.
     *
     * @param rail - Input value for the withRail operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRail(rail: UniqueSegmentPieceState | UniqueSegmentPieceValue): RailRequestState;
    /**
     * Returns a copy updated with Docked.
     *
     * @param docked - Input value for the withDocked operation.
     * @returns The computed StarMade-Decoder value.
     */
    withDocked(docked: UniqueSegmentPieceState | UniqueSegmentPieceValue): RailRequestState;
    /**
     * Returns a copy updated with TurretTransform.
     *
     * @param transform - Input value for the withTurretTransform operation.
     * @returns The computed StarMade-Decoder value.
     */
    withTurretTransform(transform: EntMatrix4f): RailRequestState;
    /**
     * Returns a copy updated with MovedTransform.
     *
     * @param transform - Input value for the withMovedTransform operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMovedTransform(transform: EntMatrix4f): RailRequestState;
    /**
     * Returns a copy updated with RailDockerPosOnRail.
     *
     * @param position - Input value for the withRailDockerPosOnRail operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailDockerPosOnRail(position: EntVector3i): RailRequestState;
    /**
     * Returns a copy updated with RailMovingLocalAtDockTransform.
     *
     * @param transform - Input value for the withRailMovingLocalAtDockTransform operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailMovingLocalAtDockTransform(transform: EntMatrix4f): RailRequestState;
    /**
     * Returns a copy updated with RailMovingToDockerPosOnRail.
     *
     * @param position - Input value for the withRailMovingToDockerPosOnRail operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailMovingToDockerPosOnRail(position: EntVector3i | null): RailRequestState;
    /**
     * Returns a copy updated with DidRotationInPlace.
     *
     * @param didRotationInPlace - Input value for the withDidRotationInPlace operation.
     * @returns The computed StarMade-Decoder value.
     */
    withDidRotationInPlace(didRotationInPlace: boolean): RailRequestState;
    /**
     * Returns a copy updated with DockingPermission.
     *
     * @param dockingPermission - Input value for the withDockingPermission operation.
     * @returns The computed StarMade-Decoder value.
     */
    withDockingPermission(dockingPermission: number | null): RailRequestState;
    /**
     * Handles the disconnectRequest operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    disconnectRequest(): RailRequestState;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): RailRequestSummary;
    /**
     * Returns a copy updated with Child.
     *
     * @param index - Input value for the _withChild operation.
     * @param tag - Input value for the _withChild operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _withChild;
}
/**
 * Represents the RailControllerState model used by high-level StarMade object modelling.
 */
export declare class RailControllerState extends EntSlotObject {
    /**
     * Creates a RailControllerState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the modeCode operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get modeCode(): number;
    /**
     * Handles the mode operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get mode(): 'none' | 'docked' | 'railRoot' | 'activeRequest' | 'unknown';
    /**
     * Handles the requestCount operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get requestCount(): number;
    /**
     * Validates edDockCount for high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get expectedDockCount(): number;
    /**
     * Handles the currentRequest operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get currentRequest(): RailRequestState | null;
    /**
     * Validates edRequests for high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get expectedRequests(): readonly RailRequestState[];
    /**
     * Returns a copy updated with CurrentRequest.
     *
     * @param request - Input value for the withCurrentRequest operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCurrentRequest(request: RailRequestState | null): RailControllerState;
    /**
     * Returns a copy updated with ExpectedRequests.
     *
     * @param requests - Input value for the withExpectedRequests operation.
     * @returns The computed StarMade-Decoder value.
     */
    withExpectedRequests(requests: readonly RailRequestState[]): RailControllerState;
    /**
     * Handles the addExpectedRequest operation used by high-level StarMade object modelling.
     *
     * @param request - Input value for the addExpectedRequest operation.
     * @returns The computed StarMade-Decoder value.
     */
    addExpectedRequest(request: RailRequestState): RailControllerState;
    /**
     * Handles the removeExpectedRequest operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the removeExpectedRequest operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeExpectedRequest(index: number): RailControllerState;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): RailControllerState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
    /**
     * Validates edTag for high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    private _expectedTag;
}
/**
 * Represents the CoreTimerState model used by high-level StarMade object modelling.
 */
export declare class CoreTimerState extends EntSlotObject {
    /**
     * Creates a CoreTimerState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the timeLeftMs operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get timeLeftMs(): bigint | null;
    /**
     * Handles the active operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get active(): boolean;
    /**
     * Returns a copy updated with TimeLeftMs.
     *
     * @param timeLeftMs - Input value for the withTimeLeftMs operation.
     * @returns The computed StarMade-Decoder value.
     */
    withTimeLeftMs(timeLeftMs: bigint | number): CoreTimerState;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): CoreTimerState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the BlueprintInfo model used by high-level StarMade object modelling.
 */
export declare class BlueprintInfo extends EntSlotObject {
    /**
     * Creates a BlueprintInfo instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the path operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get path(): string;
    /**
     * Handles the identifier operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get identifier(): string;
    /**
     * Loads edFromBlueprint from StarMade project files.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get loadedFromBlueprint(): boolean;
    /**
     * Returns a copy updated with Path.
     *
     * @param path - Input value for the withPath operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPath(path: string): BlueprintInfo;
    /**
     * Returns a copy updated with Identifier.
     *
     * @param identifier - Input value for the withIdentifier operation.
     * @returns The computed StarMade-Decoder value.
     */
    withIdentifier(identifier: string): BlueprintInfo;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): BlueprintInfo;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the ItemsToSpawnWith model used by high-level StarMade object modelling.
 */
export declare class ItemsToSpawnWith extends EntSlotObject {
    /**
     * Creates a ItemsToSpawnWith instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the elementCountMap operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get elementCountMap(): ElementCountMap;
    /**
     * Handles the counts operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get counts(): readonly BlockCount[];
    /**
     * Converts this value to talBlocks.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get totalBlocks(): number;
    /**
     * Returns Count.
     *
     * @param type - Input value for the getCount operation.
     * @returns The computed StarMade-Decoder value.
     */
    getCount(type: number): number;
    /**
     * Returns a copy updated with Count.
     *
     * @param type - Input value for the withCount operation.
     * @param count - Input value for the withCount operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCount(type: number, count: number): ItemsToSpawnWith;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): ItemsToSpawnWith;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the QuarterState model used by high-level StarMade object modelling.
 */
export declare class QuarterState {
    readonly version: number;
    readonly type: number;
    readonly typeName: string;
    readonly min: EntVector3i;
    readonly max: EntVector3i;
    readonly id: number;
    readonly status?: string;
    readonly integrity?: number;
    readonly priority?: number;
    readonly index?: bigint;
    readonly childIds: readonly number[];
    readonly extra: EntSlotObject | null;
    private readonly _tag;
    /**
     * Creates a QuarterState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag: Tag, options?: TagReadOptions);
    /**
     * Builds a value for high-level StarMade object modelling.
     *
     * @param data - Input value for the create operation.
     * @returns The computed StarMade-Decoder value.
     */
    static create(data: {
        type: number;
        min: EntVector3i;
        max: EntVector3i;
        id: number;
        status?: string;
        integrity?: number;
        priority?: number;
        index?: bigint | number;
        childIds?: readonly number[];
        extra?: EntSlotObject | null;
    }, options?: TagReadOptions): QuarterState;
    /**
     * Returns a copy updated with Type.
     *
     * @param type - Input value for the withType operation.
     * @returns The computed StarMade-Decoder value.
     */
    withType(type: number): QuarterState;
    /**
     * Returns a copy updated with Bounds.
     *
     * @param min - Input value for the withBounds operation.
     * @param max - Input value for the withBounds operation.
     * @returns The computed StarMade-Decoder value.
     */
    withBounds(min: EntVector3i, max: EntVector3i): QuarterState;
    /**
     * Returns a copy updated with Id.
     *
     * @param id - Input value for the withId operation.
     * @returns The computed StarMade-Decoder value.
     */
    withId(id: number): QuarterState;
    /**
     * Returns a copy updated with Status.
     *
     * @param status - Input value for the withStatus operation.
     * @returns The computed StarMade-Decoder value.
     */
    withStatus(status: string): QuarterState;
    /**
     * Returns a copy updated with Integrity.
     *
     * @param integrity - Input value for the withIntegrity operation.
     * @returns The computed StarMade-Decoder value.
     */
    withIntegrity(integrity: number): QuarterState;
    /**
     * Returns a copy updated with Priority.
     *
     * @param priority - Input value for the withPriority operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPriority(priority: number): QuarterState;
    /**
     * Returns a copy updated with Index.
     *
     * @param index - Input value for the withIndex operation.
     * @returns The computed StarMade-Decoder value.
     */
    withIndex(index: bigint | number): QuarterState;
    /**
     * Returns a copy updated with ChildIds.
     *
     * @param childIds - Input value for the withChildIds operation.
     * @returns The computed StarMade-Decoder value.
     */
    withChildIds(childIds: readonly number[]): QuarterState;
    /**
     * Returns a copy updated with Extra.
     *
     * @param extra - Input value for the withExtra operation.
     * @returns The computed StarMade-Decoder value.
     */
    withExtra(extra: EntSlotObject | null): QuarterState;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): QuarterSummary;
}
/**
 * Represents the QuarterManagerState model used by high-level StarMade object modelling.
 */
export declare class QuarterManagerState extends EntSlotObject {
    /**
     * Creates a QuarterManagerState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the version operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get version(): number;
    /**
     * Handles the quarters operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get quarters(): readonly QuarterState[];
    /**
     * Returns a copy updated with Version.
     *
     * @param version - Input value for the withVersion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withVersion(version: number): QuarterManagerState;
    /**
     * Returns a copy updated with Quarter.
     *
     * @param index - Input value for the withQuarter operation.
     * @param quarter - Input value for the withQuarter operation.
     * @returns The computed StarMade-Decoder value.
     */
    withQuarter(index: number, quarter: QuarterState): QuarterManagerState;
    /**
     * Handles the addQuarter operation used by high-level StarMade object modelling.
     *
     * @param quarter - Input value for the addQuarter operation.
     * @returns The computed StarMade-Decoder value.
     */
    addQuarter(quarter: QuarterState): QuarterManagerState;
    /**
     * Handles the clearQuarters operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clearQuarters(): QuarterManagerState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the PlayerInfoHistoryEntry model used by high-level StarMade object modelling.
 */
export declare class PlayerInfoHistoryEntry {
    #private;
    readonly time: bigint;
    readonly ip: string;
    readonly starmadeName: string;
    /** Creates a detached history record using the persisted LONG/STRING/STRING schema. */
    constructor(time: bigint, ip: string, starmadeName: string, options?: TagReadOptions, source?: TagModelFile);
    /** Creates a record; numeric timestamps must be exact integers. */
    static create(time: bigint | number, ip: string, starmadeName?: string, options?: TagReadOptions): PlayerInfoHistoryEntry;
    /** Reads a complete record and preserves names and extension fields. */
    static fromTag(tag: Tag, options?: TagReadOptions): PlayerInfoHistoryEntry;
    /** Changes the exact persisted timestamp without losing extension fields. */
    withTime(time: bigint | number): PlayerInfoHistoryEntry;
    /** Changes only the stored address. */
    withIp(ip: string): PlayerInfoHistoryEntry;
    /** Changes only the stored player name. */
    withStarmadeName(starmadeName: string): PlayerInfoHistoryEntry;
    /** Validates a detached revision against the original limits. */
    private updated;
    /** Returns a complete detached record. */
    toTag(): Tag;
}
/**
 * Represents the PlayerInfoHistoryList model used by high-level StarMade object modelling.
 */
export declare class PlayerInfoHistoryList extends EntSlotObject {
    /**
     * Creates a PlayerInfoHistoryList instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Returns iterable key/value entries for this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get entries(): readonly PlayerInfoHistoryEntry[];
    /**
     * Handles the addEntry operation used by high-level StarMade object modelling.
     *
     * @param entry - Input value for the addEntry operation.
     * @returns The computed StarMade-Decoder value.
     */
    addEntry(entry: PlayerInfoHistoryEntry): PlayerInfoHistoryList;
    /**
     * Returns a copy updated with Entry.
     *
     * @param index - Input value for the withEntry operation.
     * @param entry - Input value for the withEntry operation.
     * @returns The computed StarMade-Decoder value.
     */
    withEntry(index: number, entry: PlayerInfoHistoryEntry): PlayerInfoHistoryList;
    /**
     * Handles the removeEntry operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the removeEntry operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeEntry(index: number): PlayerInfoHistoryList;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): PlayerInfoHistoryList;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the ScanDataRecord model used by high-level StarMade object modelling.
 */
export declare class ScanDataRecord {
    readonly origin: EntVector3i;
    readonly time: bigint;
    readonly range: number;
    readonly systemOwnershipType: number;
    readonly entityData: readonly ScanEntityData[];
    readonly resourceData: readonly ScanResourceData[];
    private readonly _tag;
    /**
     * Creates a ScanDataRecord instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag: Tag, options?: TagReadOptions);
    /**
     * Builds a value for high-level StarMade object modelling.
     *
     * @param data - Input value for the create operation.
     * @returns The computed StarMade-Decoder value.
     */
    static create(data: {
        origin: EntVector3i;
        time: bigint | number;
        range: number;
        systemOwnershipType?: number;
        entityData?: readonly ScanEntityData[];
        resourceData?: readonly ScanResourceData[];
    }, options?: TagReadOptions): ScanDataRecord;
    /**
     * Returns a copy updated with Origin.
     *
     * @param origin - Input value for the withOrigin operation.
     * @returns The computed StarMade-Decoder value.
     */
    withOrigin(origin: EntVector3i): ScanDataRecord;
    /**
     * Returns a copy updated with Time.
     *
     * @param time - Input value for the withTime operation.
     * @returns The computed StarMade-Decoder value.
     */
    withTime(time: bigint | number): ScanDataRecord;
    /**
     * Returns a copy updated with Range.
     *
     * @param range - Input value for the withRange operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRange(range: number): ScanDataRecord;
    /**
     * Returns a copy updated with SystemOwnershipType.
     *
     * @param systemOwnershipType - Input value for the withSystemOwnershipType operation.
     * @returns The computed StarMade-Decoder value.
     */
    withSystemOwnershipType(systemOwnershipType: number): ScanDataRecord;
    /**
     * Returns a copy updated with EntityData.
     *
     * @param entityData - Input value for the withEntityData operation.
     * @returns The computed StarMade-Decoder value.
     */
    withEntityData(entityData: readonly ScanEntityData[]): ScanDataRecord;
    /**
     * Handles the addEntityData operation used by high-level StarMade object modelling.
     *
     * @param entity - Input value for the addEntityData operation.
     * @returns The computed StarMade-Decoder value.
     */
    addEntityData(entity: ScanEntityData): ScanDataRecord;
    /**
     * Returns a copy updated with ResourceData.
     *
     * @param resourceData - Input value for the withResourceData operation.
     * @returns The computed StarMade-Decoder value.
     */
    withResourceData(resourceData: readonly ScanResourceData[]): ScanDataRecord;
    /**
     * Handles the addResourceData operation used by high-level StarMade object modelling.
     *
     * @param resource - Input value for the addResourceData operation.
     * @returns The computed StarMade-Decoder value.
     */
    addResourceData(resource: ScanResourceData): ScanDataRecord;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
}
/**
 * Represents the ScanHistory model used by high-level StarMade object modelling.
 */
export declare class ScanHistory extends EntSlotObject {
    /**
     * Creates a ScanHistory instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the scans operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get scans(): readonly ScanDataRecord[];
    /**
     * Returns a copy updated with Scan.
     *
     * @param index - Input value for the withScan operation.
     * @param scan - Input value for the withScan operation.
     * @returns The computed StarMade-Decoder value.
     */
    withScan(index: number, scan: ScanDataRecord): ScanHistory;
    /**
     * Handles the addScan operation used by high-level StarMade object modelling.
     *
     * @param scan - Input value for the addScan operation.
     * @returns The computed StarMade-Decoder value.
     */
    addScan(scan: ScanDataRecord): ScanHistory;
    /**
     * Handles the removeScan operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the removeScan operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeScan(index: number): ScanHistory;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): ScanHistory;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the SavedCoordinateEntry model used by high-level StarMade object modelling.
 */
export declare class SavedCoordinateEntry {
    #private;
    readonly name: string;
    readonly icon: number;
    readonly sector: EntVector3i;
    readonly color: EntVector4f;
    /** Creates a stored coordinate and color; no world/display transformation is calculated. */
    constructor(sector: EntVector3i, name: string, color?: EntVector4f, icon?: number, options?: TagReadOptions, source?: TagModelFile);
    /** Creates a coordinate using the actual stored defaults. */
    static create(sector: EntVector3i, name: string, color?: EntVector4f, icon?: number, options?: TagReadOptions): SavedCoordinateEntry;
    /** Reads a coordinate and the complete optional color/icon pair. */
    static fromTag(tag: Tag, options?: TagReadOptions): SavedCoordinateEntry;
    /** Changes only the stored sector. */
    withSector(sector: EntVector3i): SavedCoordinateEntry;
    /** Changes only the stored label. */
    withName(name: string): SavedCoordinateEntry;
    /** Changes the stored color, adding the historical icon default when absent. */
    withColor(color: EntVector4f): SavedCoordinateEntry;
    /** Changes the stored icon, adding the historical color default when absent. */
    withIcon(icon: number): SavedCoordinateEntry;
    /** Retains unknown fields and names while introducing optional pairs together. */
    private updated;
    /** Returns the original or edited detached Tag graph. */
    toTag(): Tag;
}
/**
 * Represents the SavedCoordinates model used by high-level StarMade object modelling.
 */
export declare class SavedCoordinates extends EntSlotObject {
    /**
     * Creates a SavedCoordinates instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Returns iterable key/value entries for this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get entries(): readonly SavedCoordinateEntry[];
    /**
     * Handles the add operation used by high-level StarMade object modelling.
     *
     * @param entry - Input value for the add operation.
     * @returns The computed StarMade-Decoder value.
     */
    add(entry: SavedCoordinateEntry): SavedCoordinates;
    /**
     * Returns a copy updated with Entry.
     *
     * @param index - Input value for the withEntry operation.
     * @param entry - Input value for the withEntry operation.
     * @returns The computed StarMade-Decoder value.
     */
    withEntry(index: number, entry: SavedCoordinateEntry): SavedCoordinates;
    /**
     * Handles the remove operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the remove operation.
     * @returns The computed StarMade-Decoder value.
     */
    remove(index: number): SavedCoordinates;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): SavedCoordinates;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the IgnoredPlayers model used by high-level StarMade object modelling.
 */
export declare class IgnoredPlayers extends EntSlotObject {
    /**
     * Creates a IgnoredPlayers instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the names operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get names(): readonly string[];
    /**
     * Handles the add operation used by high-level StarMade object modelling.
     *
     * @param name - Input value for the add operation.
     * @returns The computed StarMade-Decoder value.
     */
    add(name: string): IgnoredPlayers;
    /**
     * Handles the remove operation used by high-level StarMade object modelling.
     *
     * @param name - Input value for the remove operation.
     * @returns The computed StarMade-Decoder value.
     */
    remove(name: string): IgnoredPlayers;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): IgnoredPlayers;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the InventoryBackupState model used by high-level StarMade object modelling.
 */
export declare class InventoryBackupState extends EntSlotObject {
    /**
     * Creates a InventoryBackupState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Reports whether hasBackup is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hasBackup(): boolean;
    /**
     * Handles the mainInventory operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get mainInventory(): Inventory | null;
    /**
     * Handles the capsuleInventory operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get capsuleInventory(): Inventory | null;
    /**
     * Handles the microInventory operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get microInventory(): Inventory | null;
    /**
     * Handles the macroInventory operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get macroInventory(): Inventory | null;
    /**
     * Returns a copy updated with MainInventory.
     *
     * @param inventory - Input value for the withMainInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMainInventory(inventory: Inventory): InventoryBackupState;
    /**
     * Returns a copy updated with CapsuleInventory.
     *
     * @param inventory - Input value for the withCapsuleInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCapsuleInventory(inventory: Inventory): InventoryBackupState;
    /**
     * Returns a copy updated with MicroInventory.
     *
     * @param inventory - Input value for the withMicroInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMicroInventory(inventory: Inventory): InventoryBackupState;
    /**
     * Returns a copy updated with MacroInventory.
     *
     * @param inventory - Input value for the withMacroInventory operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMacroInventory(inventory: Inventory): InventoryBackupState;
    /**
     * Returns a copy updated with Inventories.
     *
     * @param inventories - Input value for the withInventories operation.
     * @returns The computed StarMade-Decoder value.
     */
    withInventories(inventories: {
        mainInventory: Inventory;
        capsuleInventory: Inventory;
        microInventory: Inventory;
        macroInventory: Inventory;
    }): InventoryBackupState;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): InventoryBackupState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
    /**
     * Handles the inventoryAt operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the _inventoryAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _inventoryAt;
    /**
     * Returns a copy updated with InventoryAt.
     *
     * @param index - Input value for the _withInventoryAt operation.
     * @param inventory - Input value for the _withInventoryAt operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _withInventoryAt;
}
/**
 * Represents the CargoInventoryBlock model used by high-level StarMade object modelling.
 */
export declare class CargoInventoryBlock extends EntSlotObject {
    /**
     * Creates a CargoInventoryBlock instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the piece operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get piece(): CargoInventoryBlockValue | null;
    /**
     * Returns a copy updated with Piece.
     *
     * @param piece - Input value for the withPiece operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPiece(piece: CargoInventoryBlockValue): CargoInventoryBlock;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): CargoInventoryBlock;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the WarpGateInfo model used by high-level StarMade object modelling.
 */
export declare class WarpGateInfo extends EntSlotObject {
    /**
     * Creates a WarpGateInfo instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): WarpGateInfo;
}
/**
 * Represents the RaceGateInfo model used by high-level StarMade object modelling.
 */
export declare class RaceGateInfo extends EntSlotObject {
    /**
     * Creates a RaceGateInfo instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): RaceGateInfo;
}
/**
 * Represents the ManagerModuleEntryState model used by high-level StarMade object modelling.
 */
export declare class ManagerModuleEntryState {
    readonly positionIndex: bigint;
    readonly position: EntVector3i;
    readonly payloadType: string;
    private readonly _tag;
    /**
     * Creates a ManagerModuleEntryState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag: Tag, options?: TagReadOptions);
    /**
     * Handles the payload operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get payload(): EntSlotObject;
    /**
     * Handles the chargeState operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get chargeState(): {
        readonly encodedCharge: number;
        readonly autoCharge: boolean;
        readonly active: boolean;
    } | null;
    /**
     * Handles the transporterTarget operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get transporterTarget(): {
        readonly name: string;
        readonly destinationUid: string;
        readonly destinationBlock: EntVector3i;
        readonly publicAccess: number;
    } | null;
    /**
     * Returns a copy updated with Position.
     *
     * @param position - Input value for the withPosition operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPosition(position: EntVector3i): ManagerModuleEntryState;
    /**
     * Returns a copy updated with PositionIndex.
     *
     * @param positionIndex - Input value for the withPositionIndex operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPositionIndex(positionIndex: bigint | number): ManagerModuleEntryState;
    /**
     * Returns a copy updated with Payload.
     *
     * @param payload - Input value for the withPayload operation.
     * @returns The computed StarMade-Decoder value.
     */
    withPayload(payload: EntSlotObject): ManagerModuleEntryState;
    /**
     * Returns a copy updated with ChargeState.
     *
     * @param encodedCharge - Input value for the withChargeState operation.
     * @param autoCharge - Input value for the withChargeState operation.
     * @param active - Input value for the withChargeState operation.
     * @returns The computed StarMade-Decoder value.
     */
    withChargeState(encodedCharge: number, autoCharge?: boolean, active?: boolean): ManagerModuleEntryState;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the ManagerModuleState model used by high-level StarMade object modelling.
 */
export declare class ManagerModuleState extends EntSlotObject {
    /**
     * Creates a ManagerModuleState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the tagId operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get tagId(): string | null;
    /**
     * Handles the metadataCount operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get metadataCount(): number;
    /**
     * Handles the moduleKind operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get moduleKind(): string;
    /**
     * Returns iterable key/value entries for this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get entries(): readonly ManagerModuleEntryState[];
    /**
     * Returns a copy updated with Entry.
     *
     * @param index - Input value for the withEntry operation.
     * @param entry - Input value for the withEntry operation.
     * @returns The computed StarMade-Decoder value.
     */
    withEntry(index: number, entry: ManagerModuleEntryState): ManagerModuleState;
    /**
     * Handles the addEntry operation used by high-level StarMade object modelling.
     *
     * @param entry - Input value for the addEntry operation.
     * @returns The computed StarMade-Decoder value.
     */
    addEntry(entry: ManagerModuleEntryState): ManagerModuleState;
    /**
     * Handles the removeEntry operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the removeEntry operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeEntry(index: number): ManagerModuleState;
    /**
     * Handles the clearEntries operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clearEntries(): ManagerModuleState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the ManagerModulesState model used by high-level StarMade object modelling.
 */
export declare class ManagerModulesState extends EntSlotObject {
    /**
     * Creates a ManagerModulesState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the modules operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get modules(): readonly ManagerModuleState[];
    /**
     * Handles the moduleIds operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get moduleIds(): readonly string[];
    /**
     * Returns Module.
     *
     * @param tagId - Input value for the getModule operation.
     * @returns The computed StarMade-Decoder value.
     */
    getModule(tagId: string): ManagerModuleState | null;
    /**
     * Returns Modules.
     *
     * @param tagId - Input value for the getModules operation.
     * @returns The computed StarMade-Decoder value.
     */
    getModules(tagId: string): readonly ManagerModuleState[];
    /**
     * Returns a copy updated with Module.
     *
     * @param tagId - Input value for the withModule operation.
     * @param module - Input value for the withModule operation.
     * @returns The computed StarMade-Decoder value.
     */
    withModule(tagId: string, module: ManagerModuleState): ManagerModulesState;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): ManagerModulesState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the AiConfigurationState model used by high-level StarMade object modelling.
 */
export declare class AiConfigurationState extends EntSlotObject {
    /**
     * Creates a AiConfigurationState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Stores tings.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get settings(): readonly {
        readonly id: number;
        readonly value: string;
    }[];
    /**
     * Returns Setting.
     *
     * @param id - Input value for the getSetting operation.
     * @returns The computed StarMade-Decoder value.
     */
    getSetting(id: number): string | null;
    /**
     * Returns a copy updated with Setting.
     *
     * @param id - Input value for the withSetting operation.
     * @param value - Input value for the withSetting operation.
     * @returns The computed StarMade-Decoder value.
     */
    withSetting(id: number, value: string | boolean | number): AiConfigurationState;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): AiConfigurationState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the UnloadedDummiesState model used by high-level StarMade object modelling.
 */
export declare class UnloadedDummiesState extends EntSlotObject {
    /**
     * Creates a UnloadedDummiesState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the dummyCount operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get dummyCount(): number;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): UnloadedDummiesState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the ModuleExplosionState model used by high-level StarMade object modelling.
 */
export declare class ModuleExplosionState {
    private readonly _tag;
    /**
     * Creates a ModuleExplosionState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag: Tag, options?: TagReadOptions);
    /**
     * Builds a value for high-level StarMade object modelling.
     *
     * @param data - Input value for the create operation.
     * @returns The computed StarMade-Decoder value.
     */
    static create(data?: {
        created?: bigint | number;
        lastExplosion?: bigint | number;
        explosionDelay?: bigint | number;
        moduleId?: bigint | number;
        radius?: number;
        damage?: number;
        min?: EntVector3f;
        max?: EntVector3f;
        explosionPositions?: readonly (bigint | number)[];
        chain?: boolean;
        cause?: number;
    }, options?: TagReadOptions): ModuleExplosionState;
    /**
     * Handles the version operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get version(): number;
    /**
     * Builds d for high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get created(): bigint;
    /**
     * Handles the lastExplosion operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get lastExplosion(): bigint;
    /**
     * Handles the explosionDelay operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get explosionDelay(): bigint;
    /**
     * Handles the moduleId operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get moduleId(): bigint;
    /**
     * Handles the radius operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get radius(): number;
    /**
     * Handles the damage operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get damage(): number;
    /**
     * Handles the min operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get min(): EntVector3f | null;
    /**
     * Handles the max operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get max(): EntVector3f | null;
    /**
     * Handles the explosionPositions operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get explosionPositions(): readonly bigint[];
    /**
     * Handles the chain operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get chain(): boolean;
    /**
     * Handles the cause operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get cause(): number;
    /**
     * Handles the summary operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get summary(): ModuleExplosionSummary;
    /**
     * Returns a copy updated with Created.
     *
     * @param created - Input value for the withCreated operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCreated(created: bigint | number): ModuleExplosionState;
    /**
     * Returns a copy updated with LastExplosion.
     *
     * @param lastExplosion - Input value for the withLastExplosion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLastExplosion(lastExplosion: bigint | number): ModuleExplosionState;
    /**
     * Returns a copy updated with ExplosionDelay.
     *
     * @param explosionDelay - Input value for the withExplosionDelay operation.
     * @returns The computed StarMade-Decoder value.
     */
    withExplosionDelay(explosionDelay: bigint | number): ModuleExplosionState;
    /**
     * Returns a copy updated with ModuleId.
     *
     * @param moduleId - Input value for the withModuleId operation.
     * @returns The computed StarMade-Decoder value.
     */
    withModuleId(moduleId: bigint | number): ModuleExplosionState;
    /**
     * Returns a copy updated with Radius.
     *
     * @param radius - Input value for the withRadius operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRadius(radius: number): ModuleExplosionState;
    /**
     * Returns a copy updated with Damage.
     *
     * @param damage - Input value for the withDamage operation.
     * @returns The computed StarMade-Decoder value.
     */
    withDamage(damage: number): ModuleExplosionState;
    /**
     * Returns a copy updated with Bounds.
     *
     * @param min - Input value for the withBounds operation.
     * @param max - Input value for the withBounds operation.
     * @returns The computed StarMade-Decoder value.
     */
    withBounds(min: EntVector3f, max: EntVector3f): ModuleExplosionState;
    /**
     * Returns a copy updated with ExplosionPositions.
     *
     * @param positions - Input value for the withExplosionPositions operation.
     * @returns The computed StarMade-Decoder value.
     */
    withExplosionPositions(positions: readonly (bigint | number)[]): ModuleExplosionState;
    /**
     * Handles the addExplosionPosition operation used by high-level StarMade object modelling.
     *
     * @param position - Input value for the addExplosionPosition operation.
     * @returns The computed StarMade-Decoder value.
     */
    addExplosionPosition(position: bigint | number): ModuleExplosionState;
    /**
     * Handles the removeExplosionPosition operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the removeExplosionPosition operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeExplosionPosition(index: number): ModuleExplosionState;
    /**
     * Returns a copy updated with Chain.
     *
     * @param chain - Input value for the withChain operation.
     * @returns The computed StarMade-Decoder value.
     */
    withChain(chain: boolean): ModuleExplosionState;
    /**
     * Returns a copy updated with Cause.
     *
     * @param cause - Input value for the withCause operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCause(cause: number): ModuleExplosionState;
    /**
     * Converts this value to Tag.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toTag(): Tag;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): ModuleExplosionSummary;
}
/**
 * Represents the ModuleExplosionsState model used by high-level StarMade object modelling.
 */
export declare class ModuleExplosionsState extends EntSlotObject {
    /**
     * Creates a ModuleExplosionsState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the explosions operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get explosions(): readonly ModuleExplosionState[];
    /**
     * Returns a copy updated with Explosion.
     *
     * @param index - Input value for the withExplosion operation.
     * @param explosion - Input value for the withExplosion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withExplosion(index: number, explosion: ModuleExplosionState): ModuleExplosionsState;
    /**
     * Handles the addExplosion operation used by high-level StarMade object modelling.
     *
     * @param explosion - Input value for the addExplosion operation.
     * @returns The computed StarMade-Decoder value.
     */
    addExplosion(explosion: ModuleExplosionState): ModuleExplosionsState;
    /**
     * Handles the removeExplosion operation used by high-level StarMade object modelling.
     *
     * @param index - Input value for the removeExplosion operation.
     * @returns The computed StarMade-Decoder value.
     */
    removeExplosion(index: number): ModuleExplosionsState;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): ModuleExplosionsState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Represents the ModDataState model used by high-level StarMade object modelling.
 */
export declare class ModDataState extends EntSlotObject {
    /**
     * Creates a ModDataState instance.
     *
     * @param tag - Input value for the constructor operation.
     */
    constructor(tag?: Tag, options?: TagReadOptions);
    /**
     * Handles the moduleCount operation used by high-level StarMade object modelling.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get moduleCount(): number;
    /**
     * Returns a cleared copy of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    clear(): ModDataState;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): Record<string, unknown>;
}
