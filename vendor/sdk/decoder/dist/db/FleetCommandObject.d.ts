/**
 * @fileoverview FleetCommand business object
 *
 * High-level wrapper around FLEETS.COMMAND (VARBINARY 1024).
 *
 * Mirrors the FleetCommand / SimpleCommand pattern from Java:
 *   - Immutable mutations via with*() methods
 *   - Named constructors: fromBytes(), create()
 *   - toBytes() for round-trip back to DB
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import { type DatabaseProfile } from './DatabaseProfile.js';
import { FLEET_COMMAND_TYPES, type FleetCommandType, type CommandArg } from './FleetDb.js';
export { FLEET_COMMAND_TYPES, type FleetCommandType, type CommandArg };
/**
 * Represents the FleetCommandObject model used by StarMade database object parsing.
 */
export declare class FleetCommandObject {
    #private;
    /** Explicit ordinal contract retained across edits. */
    readonly profile: DatabaseProfile;
    readonly fleetDbId: bigint;
    readonly commandOrdinal: number;
    readonly commandType: FleetCommandType | undefined;
    /** Detached argument tree, including nested structs and byte arrays. */
    get args(): ReadonlyArray<CommandArg>;
    /**
     * Creates a FleetCommandObject instance.
     *
     * @param fleetDbId - Input value for the constructor operation.
     * @param commandOrdinal - Input value for the constructor operation.
     * @param args - Command arguments. @param profile Explicit ordinal contract.
     */
    private constructor();
    /**
     * Decodes FLEETS.COMMAND with the selected profile (current by default).
     * Returns null for absent/empty input; malformed data throws with column/offset context.
     */
    static fromBytes(data: Buffer | Uint8Array | null | undefined, profile?: DatabaseProfile): FleetCommandObject | null;
    /**
     * Creates a new FleetCommandObject from scratch.
     *
     * @param fleetDbId  Database ID of the target fleet.
     * @param type       Command type (name from FLEET_COMMAND_TYPES).
     * @param args       Command arguments. @param profile Current game or historical SDK ordinal contract.
     */
    static create(fleetDbId: bigint, type: FleetCommandType, args?: CommandArg[], profile?: DatabaseProfile): FleetCommandObject;
    /**
     * Returns a copy updated with FleetDbId.
     *
     * @param id - Input value for the withFleetDbId operation.
     * @returns The computed StarMade-Decoder value.
     */
    withFleetDbId(id: bigint): FleetCommandObject;
    /**
     * Returns a copy updated with Command.
     *
     * @param type - Input value for the withCommand operation.
     * @param args - Input value for the withCommand operation.
     * @returns The computed StarMade-Decoder value.
     */
    withCommand(type: FleetCommandType, args?: CommandArg[]): FleetCommandObject;
    /**
     * Returns a copy updated with Args.
     *
     * @param args - Input value for the withArgs operation.
     * @returns The computed StarMade-Decoder value.
     */
    withArgs(args: CommandArg[]): FleetCommandObject;
    /** First string argument, if any (convenience for ACTIVATE_REMOTE name). */
    get firstStringArg(): string | undefined;
    /** First vec3i argument, if any (convenience for MOVE_FLEET / PATROL_FLEET target). */
    get firstVec3iArg(): {
        x: number;
        y: number;
        z: number;
    } | undefined;
    /**
     * Encodes to VARBINARY bytes for FLEETS.COMMAND.
     * @param padTo Byte padding (default 1024, matching Java).
     */
    toBytes(padTo?: number): Buffer;
    /** JSON projection with decimal long values and detached byte arrays. Nonfinite floats remain explicit strings. */
    toJSON(): {
        fleetDbId: string;
        commandOrdinal: number;
        commandType: FleetCommandType | undefined;
        args: unknown[];
    };
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
