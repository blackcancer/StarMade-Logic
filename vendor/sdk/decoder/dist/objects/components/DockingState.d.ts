/** @fileoverview Immutable docking data; positions, legacy fields and quaternions are stored without geometry calculations. */
import { Tag } from '../../core/Tag.js';
import { type TagReadOptions } from '../../core/TagParser.js';
/** Stored quaternion coordinates, with no normalization or orientation conversion. */
export interface DockingQuaternion {
    x: number;
    y: number;
    z: number;
    w: number;
}
/** Extra persisted fields and resource ceilings accepted after the original constructor arguments. */
export interface DockingStateOptions extends TagReadOptions {
    quaternion?: DockingQuaternion;
    legacyLandedTo?: Tag;
    legacyLandedPosition?: Tag;
}
/** Editable raw docking data. Historical slots remain Tags because their old layouts differ. */
export interface DockingStateFields {
    dockedTo: string;
    dockPosX: number;
    dockPosY: number;
    dockPosZ: number;
    sizeX: number;
    sizeY: number;
    sizeZ: number;
    localOrientation: number;
    quaternion: DockingQuaternion;
    legacyLandedTo: Tag;
    legacyLandedPosition: Tag;
}
/** Retains the actual docking schema, including historical optional suffixes. */
export declare class DockingState implements DockingStateFields {
    #private;
    readonly dockedTo: string;
    readonly dockPosX: number;
    readonly dockPosY: number;
    readonly dockPosZ: number;
    readonly sizeX: number;
    readonly sizeY: number;
    readonly sizeZ: number;
    readonly localOrientation: number;
    static readonly NONE = "NONE";
    /** Creates a current record; legacy slots default to the actual BYTE placeholders. */
    constructor(dockedTo: string, dockPosX: number, dockPosY: number, dockPosZ: number, sizeX: number, sizeY: number, sizeZ: number, localOrientation: number, options?: DockingStateOptions);
    /** Newly constructed undocked record. */
    static readonly UNDOCKED: DockingState;
    /** Detached quaternion values. */
    get quaternion(): DockingQuaternion;
    /** Detached obsolete landed-host slot; current records contain BYTE zero. */
    get legacyLandedTo(): Tag;
    /** Detached obsolete landed-position slot; current records contain BYTE zero. */
    get legacyLandedPosition(): Tag;
    /** Whether a host identity is stored. */
    get isDocked(): boolean;
    /** Parses required host data and validates every present typed optional field. */
    static fromTag(tag: Tag, options?: TagReadOptions): DockingState;
    /** Current semantic values, with detached legacy payloads. */
    private fields;
    /** Patches only changed fields, retaining all names, optional absences and unknown suffixes. */
    toTag(): Tag;
    /** Applies stored values without normalizing positions, sizes or orientation. */
    with(changes: Partial<DockingStateFields>): DockingState;
    /** Clears only the host, docking position and byte orientation. */
    undock(): DockingState;
    /** Replaces host and stored docking position while retaining all other data. */
    dockTo(entityUID: string, posX: number, posY: number, posZ: number, orient?: number): DockingState;
    /** Human-readable docking identity and position. */
    toString(): string;
}
