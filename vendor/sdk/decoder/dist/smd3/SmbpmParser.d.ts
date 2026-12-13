/**
 * @fileoverview SMBpm Parser
 *
 * Parses or writes StarMade blueprint and segment binary formats.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { TagReadOptions } from '../core/TagParser.js';
import type { Tag } from '../core/Tag.js';
import { Matrix4f } from '../types/Matrices.js';
import type { SegmentControllerObject } from '../objects/SegmentController.js';
import { ManagerContainer } from '../objects/components/ManagerContainer.js';
import { ThrustConfig } from '../objects/components/PowerAndThrust.js';
/**
 * Describes the DockingEntry data shape used by StarMade blueprint and segment file parsing.
 */
export interface DockingEntry {
    name: string;
    posX: number;
    posY: number;
    posZ: number;
    sizeX: number;
    sizeY: number;
    sizeZ: number;
    style: number;
    orientation: number;
    /** Local child entity offset used by StarMade when spawning this attached blueprint. */
    offset: BlueprintChildOffset;
}
/**
 * Describes the CargoPoint data shape used by StarMade blueprint and segment file parsing.
 */
export interface CargoPoint {
    posIndex: bigint;
    capacity: number;
}
/**
 * Describes the RailDockerPiece data shape used by StarMade blueprint and segment file parsing.
 */
export interface RailDockerPiece {
    posX: number;
    posY: number;
    posZ: number;
    type: number;
    orientation: number;
    active: boolean;
    hp: number;
}
/**
 * Describes the Vector3f data shape used by StarMade blueprint and segment file parsing.
 */
export interface Vector3f {
    x: number;
    y: number;
    z: number;
}
/**
 * Describes the BlueprintChildOffset data shape used by StarMade blueprint and segment file parsing.
 */
export interface BlueprintChildOffset {
    x: number;
    y: number;
    z: number;
}
/**
 * Describes the RailChildEntry data shape used by StarMade blueprint and segment file parsing.
 */
export interface RailChildEntry {
    name: string;
    /** High-level rail docking request decoded from tag. */
    request: RailChildRequest | null;
    /** Local child entity offset computed from the rail request tag, when available. */
    offset: BlueprintChildOffset | null;
}
/**
 * Describes the BlueprintChildTransform data shape used by StarMade blueprint and segment file parsing.
 */
export interface BlueprintChildTransform {
    name: string;
    mode: 'docking' | 'rail';
    offset: BlueprintChildOffset;
}
/**
 * Describes the AiConfigEntry data shape used by StarMade blueprint and segment file parsing.
 */
export interface AiConfigEntry {
    id: number;
    value: string;
}
/**
 * Describes the AiConfig data shape used by StarMade blueprint and segment file parsing.
 */
export interface AiConfig {
    tagName: string | null;
    entries: AiConfigEntry[];
    values: Record<number, string>;
}
/**
 * Describes the RailPieceRef data shape used by StarMade blueprint and segment file parsing.
 */
export interface RailPieceRef {
    kind: number;
    uid: string;
    position: BlueprintChildOffset;
    type: number;
    orientation: number;
    active: boolean;
    hp: number;
}
/**
 * Describes the RailChildRequest data shape used by StarMade blueprint and segment file parsing.
 */
export interface RailChildRequest {
    railTagType: number;
    rail: RailPieceRef | null;
    docked: RailPieceRef | null;
    railTransform: Matrix4f | null;
    dockedTransform: Matrix4f | null;
    railContact: BlueprintChildOffset | null;
    movingAtDockTransform: Matrix4f | null;
    flags: number[];
}
/**
 * Describes the WirelessMarker data shape used by StarMade blueprint and segment file parsing.
 */
export interface WirelessMarker {
    /** Rail UID of the destination chain element. */
    marking: string;
    /** Packed element index of the marker location. */
    markerLocation: bigint;
    /** Packed element index of the source activation controller. */
    fromLocation: bigint;
}
/**
 * Describes the SmbpmFile data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmbpmFile {
    metaVersion: number;
    /** Manager-container state. Legacy entity objects remain accepted as explicit writer input. */
    manager: ManagerContainer | SegmentControllerObject | null;
    /** Legacy docking connections */
    dockingEntries: DockingEntry[];
    /** Rail UID (for RAIL_BYTE) */
    railUID?: string;
    /** Rail root minimum bound from RAIL_BYTE. */
    railRootMin: Vector3f | null;
    /** Rail root maximum bound from RAIL_BYTE. */
    railRootMax: Vector3f | null;
    /** Wireless logic markers (BBWirelessLogicMarker, metaVersion >= 2) */
    wirelessMarkers: WirelessMarker[];
    /** Rail children */
    railChildren: RailChildEntry[];
    /** Spawn offsets for attached blueprint children declared in DOCKING_BYTE or RAIL_BYTE. */
    childTransforms: BlueprintChildTransform[];
    /** High-level AI config view. */
    aiConfig: AiConfig | null;
    /** Rail docker pieces */
    railDockerPieces: RailDockerPiece[];
    /** Cargo points */
    cargoPoints: CargoPoint[];
    /** Lock box (same format as cargo) */
    lockBoxPoints: CargoPoint[];
    /** High-level thrust configuration. */
    thrustConfig: ThrustConfig | null;
}
/**
 * Describes the SmbpmInternalState data shape used by StarMade blueprint and segment file parsing.
 */
export interface SmbpmInternalState {
    /** Presence flags distinguish an absent section payload from a present empty list. */
    cargoPresent?: boolean;
    lockBoxPresent?: boolean;
    railDockerPresent?: boolean;
    managerRaw?: Uint8Array | null;
    managerTag?: Tag | null;
    aiRaw?: Uint8Array | null;
    aiTag?: Tag | null;
    thrustRaw?: Uint8Array | null;
    thrustTag?: Tag | null;
}
/**
 * Describes the RailChildInternalState data shape used by StarMade blueprint and segment file parsing.
 */
export interface RailChildInternalState {
    tagRaw?: Uint8Array | null;
    tag?: Tag | null;
}
/**
 * Represents the BlueprintMeta model used by StarMade blueprint and segment file parsing.
 */
export declare class BlueprintMeta implements SmbpmFile {
    metaVersion: number;
    manager: ManagerContainer | SegmentControllerObject | null;
    dockingEntries: DockingEntry[];
    railUID?: string;
    railRootMin: Vector3f | null;
    railRootMax: Vector3f | null;
    wirelessMarkers: WirelessMarker[];
    railChildren: RailChildEntry[];
    childTransforms: BlueprintChildTransform[];
    aiConfig: AiConfig | null;
    railDockerPieces: RailDockerPiece[];
    cargoPoints: CargoPoint[];
    lockBoxPoints: CargoPoint[];
    thrustConfig: ThrustConfig | null;
    /**
     * Creates a BlueprintMeta instance.
     *
     * @param input - Input value for the constructor operation.
     */
    constructor(input: SmbpmFile);
    /**
     * Reports whether hasManager is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hasManager(): boolean;
    /**
     * Reports whether hasRails is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get hasRails(): boolean;
    /**
     * Handles the attachmentCount operation used by StarMade blueprint and segment file parsing.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get attachmentCount(): number;
    /**
     * Handles the childTransformFor operation used by StarMade blueprint and segment file parsing.
     *
     * @param name - Input value for the childTransformFor operation.
     * @returns The computed StarMade-Decoder value.
     */
    childTransformFor(name: string): BlueprintChildTransform | null;
    /**
     * Handles the childOffsetFor operation used by StarMade blueprint and segment file parsing.
     *
     * @param name - Input value for the childOffsetFor operation.
     * @returns The computed StarMade-Decoder value.
     */
    childOffsetFor(name: string): BlueprintChildOffset | null;
    /**
     * Returns a copy updated with MetaVersion.
     *
     * @param metaVersion - Input value for the withMetaVersion operation.
     * @returns The computed StarMade-Decoder value.
     */
    withMetaVersion(metaVersion: number): BlueprintMeta;
    /**
     * Returns a copy updated with Manager.
     *
     * @param manager - Input value for the withManager operation.
     * @returns The computed StarMade-Decoder value.
     */
    withManager(manager: ManagerContainer | SegmentControllerObject | null): BlueprintMeta;
    /**
     * Returns a copy updated with DockingEntries.
     *
     * @param dockingEntries - Input value for the withDockingEntries operation.
     * @returns The computed StarMade-Decoder value.
     */
    withDockingEntries(dockingEntries: DockingEntry[]): BlueprintMeta;
    /**
     * Returns a copy updated with RailBounds.
     *
     * @param railRootMin - Input value for the withRailBounds operation.
     * @param railRootMax - Input value for the withRailBounds operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailBounds(railRootMin: Vector3f | null, railRootMax: Vector3f | null): BlueprintMeta;
    /**
     * Returns a copy updated with RailUID.
     *
     * @param railUID - Input value for the withRailUID operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailUID(railUID: string | undefined): BlueprintMeta;
    /**
     * Returns a copy updated with WirelessMarkers.
     *
     * @param wirelessMarkers - Input value for the withWirelessMarkers operation.
     * @returns The computed StarMade-Decoder value.
     */
    withWirelessMarkers(wirelessMarkers: WirelessMarker[]): BlueprintMeta;
    /**
     * Returns a copy updated with RailChildren.
     *
     * @param railChildren - Input value for the withRailChildren operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailChildren(railChildren: RailChildEntry[]): BlueprintMeta;
    /**
     * Returns a copy updated with RailChildRequest.
     *
     * @param nameOrIndex - Input value for the withRailChildRequest operation.
     * @param request - Input value for the withRailChildRequest operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailChildRequest(nameOrIndex: string | number, request: RailChildRequest | null): BlueprintMeta;
    /**
     * Returns a copy updated with AiConfig.
     *
     * @param aiConfig - Input value for the withAiConfig operation.
     * @returns The computed StarMade-Decoder value.
     */
    withAiConfig(aiConfig: AiConfig | null): BlueprintMeta;
    /**
     * Returns a copy updated with AiValue.
     *
     * @param id - Input value for the withAiValue operation.
     * @param value - Input value for the withAiValue operation.
     * @returns The computed StarMade-Decoder value.
     */
    withAiValue(id: number, value: string): BlueprintMeta;
    /**
     * Returns a copy updated with RailDockerPieces.
     *
     * @param railDockerPieces - Input value for the withRailDockerPieces operation.
     * @returns The computed StarMade-Decoder value.
     */
    withRailDockerPieces(railDockerPieces: RailDockerPiece[]): BlueprintMeta;
    /**
     * Returns a copy updated with CargoPoints.
     *
     * @param cargoPoints - Input value for the withCargoPoints operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCargoPoints(cargoPoints: CargoPoint[]): BlueprintMeta;
    /**
     * Returns a copy updated with LockBoxPoints.
     *
     * @param lockBoxPoints - Input value for the withLockBoxPoints operation.
     * @returns The computed StarMade-Decoder value.
     */
    withLockBoxPoints(lockBoxPoints: CargoPoint[]): BlueprintMeta;
    /**
     * Returns a copy updated with ThrustConfig.
     *
     * @param thrustConfig - Input value for the withThrustConfig operation.
     * @returns The computed StarMade-Decoder value.
     */
    withThrustConfig(thrustConfig: ThrustConfig | null): BlueprintMeta;
    /**
     * Returns a copy updated with the requested value.
     *
     * @param overrides - Input value for the _with operation.
     * @param options - Input value for the _with operation.
     * @returns The computed StarMade-Decoder value.
     */
    private _with;
}
/**
 * Returns SmbpmInternals.
 *
 * @param file - Input value for the getSmbpmInternals operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function getSmbpmInternals(file: SmbpmFile): SmbpmInternalState;
/**
 * Returns RailChildInternals.
 *
 * @param child - Input value for the getRailChildInternals operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function getRailChildInternals(child: RailChildEntry): RailChildInternalState;
/** Copies an attached-entity reference while retaining its original opaque rail Tag. */
export declare function renameRailChild(child: RailChildEntry, name: string): RailChildEntry;
/** Copies metadata with explicit persistence state, retaining component presence flags. */
export declare function copySmbpmWithInternals(meta: BlueprintMeta, internals: SmbpmInternalState): BlueprintMeta;
/**
 * Parses Smbpm for StarMade blueprint and segment file parsing.
 *
 * @param data - Input value for the parseSmbpm operation.
 * @param tagOptions - Limits shared by every embedded Tag, including nested GZIP payloads.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSmbpm(data: Buffer | Uint8Array, tagOptions?: TagReadOptions): BlueprintMeta;
/**
 * Returns RailChildOffsetFromTag.
 *
 * @param tag - Input value for the getRailChildOffsetFromTag operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function getRailChildOffsetFromTag(tag: Tag | null): BlueprintChildOffset | null;
/**
 * Parses AiConfigTag for StarMade blueprint and segment file parsing.
 *
 * @param tag - Input value for the parseAiConfigTag operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseAiConfigTag(tag: Tag | null): AiConfig | null;
/**
 * Handles the aiConfigToTag operation used by StarMade blueprint and segment file parsing.
 *
 * @param config - Input value for the aiConfigToTag operation.
 * @param fallback - Input value for the aiConfigToTag operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function aiConfigToTag(config: AiConfig, fallback?: Tag | null): Tag;
/**
 * Parses RailChildRequestFromTag for StarMade blueprint and segment file parsing.
 *
 * @param tag - Input value for the parseRailChildRequestFromTag operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseRailChildRequestFromTag(tag: Tag | null): RailChildRequest | null;
/**
 * Returns RailChildOffsetFromRequest.
 *
 * @param request - Input value for the getRailChildOffsetFromRequest operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function getRailChildOffsetFromRequest(request: RailChildRequest | null): BlueprintChildOffset | null;
/**
 * Handles the railChildRequestToTag operation used by StarMade blueprint and segment file parsing.
 *
 * @param request - Input value for the railChildRequestToTag operation.
 * @param fallback - Input value for the railChildRequestToTag operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function railChildRequestToTag(request: RailChildRequest, fallback?: Tag | null): Tag;
