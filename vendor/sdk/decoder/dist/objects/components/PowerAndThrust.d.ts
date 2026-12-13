/** @fileoverview Immutable power and thrust records preserving actual current and historical saved layouts. */
import { Tag } from '../../core/Tag.js';
import { type TagReadOptions } from '../../core/TagParser.js';
/** Legacy DOUBLE power is retained until a nonzero battery is explicitly introduced. */
export interface PowerStateOptions extends TagReadOptions {
    legacy?: boolean;
}
/** Editable raw reactor and battery values. */
export interface PowerStateFields {
    initialPower: number;
    initialBatteryPower: number;
}
/** Persisted reactor/battery values, without capacity or game-rule calculations. */
export declare class PowerState implements PowerStateFields {
    #private;
    readonly initialPower: number;
    readonly initialBatteryPower: number;
    /** Creates a current record unless legacy scalar storage is explicitly requested. */
    constructor(initialPower: number, initialBatteryPower: number, options?: PowerStateOptions);
    /** Empty current-format reactor state. */
    static readonly EMPTY: PowerState;
    /** Whether serialization currently fits the historical DOUBLE representation. */
    get legacy(): boolean;
    /** Parses the current two-DOUBLE schema and retains its extensions. */
    static fromTag(tag: Tag, options?: TagReadOptions): PowerState;
    /** Reads scalar historical power or delegates a current STRUCT without converting it. */
    static fromTagOld(tag: Tag, options?: TagReadOptions): PowerState;
    /** Known reactor and battery values. */
    private fields;
    /** Preserves legacy scalar names and current STRUCT extensions. */
    toTag(): Tag;
    /** Edits reactor or battery; adding a nonzero legacy battery deliberately produces a STRUCT. */
    with(changes: Partial<PowerStateFields>): PowerState;
    /** Replaces only the persisted reactor power. */
    withPower(power: number): PowerState;
    /** Replaces only battery power; returning to zero restores an original scalar envelope. */
    withBattery(battery: number): PowerState;
    /** Diagnostic stored values. */
    toString(): string;
}
/** Old Ship extra-data starts with an optional timer rather than a thrust version. */
export interface ThrustConfigOptions extends TagReadOptions {
    legacy?: boolean;
    legacyTimer?: bigint;
}
/** Persisted thrust switches and balances; no normalization or balancing rules apply. */
export interface ThrustConfigFields {
    automaticDampeners: boolean;
    automaticReactivateDampeners: boolean;
    thrustBalanceX: number;
    thrustBalanceY: number;
    thrustBalanceZ: number;
    rotationBalance: number;
    automaticDampenersOnExit: boolean;
    thrustSharing: boolean;
    repulsorBalance: number;
}
/** Current saved thrust version 0 and explicitly parsed historical Ship extra-data. */
export declare class ThrustConfig implements ThrustConfigFields {
    #private;
    readonly version: number;
    readonly automaticDampeners: boolean;
    readonly automaticReactivateDampeners: boolean;
    readonly thrustBalanceX: number;
    readonly thrustBalanceY: number;
    readonly thrustBalanceZ: number;
    readonly rotationBalance: number;
    readonly automaticDampenersOnExit: boolean;
    readonly thrustSharing: boolean;
    readonly repulsorBalance: number;
    readonly legacy: boolean;
    readonly legacyTimer: bigint | null;
    /** Retains the existing scalar constructor signature with a final limits/layout argument. */
    constructor(version: number, automaticDampeners: boolean, automaticReactivateDampeners: boolean, thrustBalanceX: number, thrustBalanceY: number, thrustBalanceZ: number, rotationBalance: number, automaticDampenersOnExit: boolean, thrustSharing: boolean, repulsorBalance: number, options?: ThrustConfigOptions);
    /** New version-zero record using the established SDK constructor defaults. */
    static readonly DEFAULT: ThrustConfig;
    /** Strictly reads the current saved version-zero layout. */
    static fromTag(tag: Tag, options?: TagReadOptions): ThrustConfig;
    /** Explicitly reads the historical Ship timer/placeholder plus thrust fields. */
    static fromTagOld(tag: Tag, options?: TagReadOptions): ThrustConfig;
    /** Common schema validation keeps required and historically optional suffixes distinct. */
    private static parse;
    /** Current known slots; old records never gain a repulsor value at an unknown extension position. */
    private fields;
    /** Returns a detached record preserving unknowns, names and absent optional fields. */
    toTag(): Tag;
    /** Edits stored balances and switches; unsupported old-format fields require explicit new construction. */
    with(changes: Partial<ThrustConfigFields>): ThrustConfig;
    /** Changes the stored dampener switch. */
    withDampeners(enabled: boolean): ThrustConfig;
    /** Changes the stored thrust-sharing switch. */
    withThrustSharing(enabled: boolean): ThrustConfig;
    /** Diagnostic persisted thrust configuration. */
    toString(): string;
}
