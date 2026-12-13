/**
 * @fileoverview Fleet DB — FLEETS.COMMAND and FLEETS.SAVED_REMOTES decoders
 *
 * Covers the two VARBINARY columns of the FLEETS table in the StarMade HSQLDB:
 *
 *   COMMAND      (VARBINARY 1024) — FleetCommand.serializeBytes()
 *   SAVED_REMOTES (VARBINARY 1024) — two distinct formats depending on origin
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import type { DecodeDiagnostic } from '../core/DecodeError.js';
import { FLEET_COMMAND_TYPES, type DatabaseProfile, type FleetCommandType } from './DatabaseProfile.js';
export { FLEET_COMMAND_TYPES, type FleetCommandType };
/** Arg type IDs from NetUtil.java — shared with the StarMade network protocol. */
export declare const CMD_TYPES: {
    readonly INT: 1;
    readonly LONG: 2;
    readonly FLOAT: 3;
    readonly STRING: 4;
    readonly BOOLEAN: 5;
    readonly BYTE: 6;
    readonly SHORT: 7;
    readonly BYTE_ARRAY: 8;
    readonly STRUCT: 9;
    readonly VECTOR3i: 10;
    readonly VECTOR3f: 11;
    readonly VECTOR4f: 12;
};
/**
 * Defines the CommandArg type used by StarMade database object parsing.
 */
export type CommandArg = {
    kind: 'int';
    value: number;
} | {
    kind: 'long';
    value: bigint;
} | {
    kind: 'float';
    value: number;
} | {
    kind: 'string';
    value: string;
} | {
    kind: 'boolean';
    value: boolean;
} | {
    kind: 'byte';
    value: number;
} | {
    kind: 'short';
    value: number;
} | {
    kind: 'bytes';
    value: Uint8Array;
} | {
    kind: 'struct';
    value: CommandArg[];
} | {
    kind: 'vec3i';
    x: number;
    y: number;
    z: number;
} | {
    kind: 'vec3f';
    x: number;
    y: number;
    z: number;
} | {
    kind: 'vec4f';
    x: number;
    y: number;
    z: number;
    w: number;
};
/**
 * Describes the FleetCommand data shape used by StarMade database object parsing.
 */
export interface FleetCommand {
    /** Database ID of the fleet this command targets. */
    fleetDbId: bigint;
    /** Command type ordinal. */
    commandOrdinal: number;
    /** Resolved command type name, or undefined if the ordinal is unknown. */
    commandType: FleetCommandType | undefined;
    /** Command arguments. */
    args: CommandArg[];
}
/**
 * Decodes `FLEETS.COMMAND` (VARBINARY 1024) using an explicit profile (current by default).
 *
 * Wire format (FleetCommand.serializeBytes → DataOutput):
 *   long  fleetDbId
 *   int   commandOrdinal
 *   byte  argCount
 *   [argCount × (byte type + value)]
 *
 * Strings use Java Modified UTF-8 (DataOutput.writeUTF).
 * Returns null if the buffer is null or empty.
 */
export declare function decodeFleetCommand(data: Buffer | Uint8Array | null | undefined, profile?: DatabaseProfile): FleetCommand | null;
/**
 * Encodes a `FleetCommand` back to VARBINARY bytes (padded to 1024 bytes as Java does).
 */
export declare function encodeFleetCommand(cmd: FleetCommand, padTo?: number): Buffer;
/** Complete or explicitly recovered remote-control states. */
export interface FleetRemotes {
    remotes: Map<string, boolean>;
    format: 'network' | 'java';
    complete: boolean;
    diagnostics: DecodeDiagnostic[];
    /** Detached original bytes for an incomplete recovery result. */
    raw?: Buffer;
}
/** Strict by default; recovery exposes an incomplete result and never hides resource-limit errors. */
export interface FleetRemotesDecodeOptions {
    mode?: 'strict' | 'recover';
}
/**
 * Decodes network remotes or the exact JDK HashMap<String,Boolean> database stream.
 * @param data Cell bytes; absent/empty input denotes no remotes.
 * @param options Explicit recovery policy.
 * @returns Complete states or an incomplete result carrying diagnostics and original bytes.
 */
export declare function decodeFleetRemotes(data: Buffer | Uint8Array | null | undefined, options?: FleetRemotesDecodeOptions): FleetRemotes;
/**
 * Encodes remotes in the explicitly selected format.
 * Network bytes are not a replacement for the Java SAVED_REMOTES database stream.
 * @param remotes Non-null string/boolean map.
 * @param format Network for the wire protocol; java for Fleet.deserializeRemotes.
 */
export declare function encodeFleetRemotes(remotes: Map<string, boolean>, format?: 'network' | 'java'): Buffer;
