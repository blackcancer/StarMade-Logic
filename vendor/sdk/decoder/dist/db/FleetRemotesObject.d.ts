/**
 * @fileoverview FleetRemotes business object
 *
 * High-level wrapper around FLEETS.SAVED_REMOTES (VARBINARY 1024).
 *
 * Models the savedRemotes HashMap<String, Boolean> from Fleet.java.
 * Stores remote-control toggle states keyed by remote name.
 *
 * @author InitSysRev
 * @version 1.1.0
 */
import { type FleetRemotesDecodeOptions } from './FleetDb.js';
import { type DecodeDiagnostic } from '../core/DecodeError.js';
/**
 * Represents the FleetRemotesObject model used by StarMade database object parsing.
 */
export declare class FleetRemotesObject {
    #private;
    /** Detached map; mutating the returned snapshot never edits this model. */
    get remotes(): ReadonlyMap<string, boolean>;
    readonly format: 'network' | 'java';
    readonly complete: boolean;
    /** Detached diagnostics for an explicitly recovered cell. */
    get diagnostics(): ReadonlyArray<DecodeDiagnostic>;
    /** Detached original recovery bytes, if parsing was incomplete. */
    get raw(): Buffer | undefined;
    /**
     * Creates a FleetRemotesObject instance.
     *
     * @param remotes - Input value for the constructor operation.
     * @param raw - Input value for the constructor operation.
     */
    private constructor();
    /**
     * Decodes FLEETS.SAVED_REMOTES bytes.
     * Supports both the network format and Java ObjectOutputStream format (AC ED).
     * Returns an empty instance for null/empty input.
     */
    static fromBytes(data: Buffer | Uint8Array | null | undefined, options?: FleetRemotesDecodeOptions): FleetRemotesObject;
    /** Creates an empty FleetRemotesObject. */
    static empty(): FleetRemotesObject;
    /** Creates a FleetRemotesObject from a plain record. */
    static from(entries: Record<string, boolean>): FleetRemotesObject;
    /** Sets (or adds) a remote state. */
    withRemote(name: string, active: boolean): FleetRemotesObject;
    /** Toggles a remote. Adds it as active if not present. */
    withToggle(name: string): FleetRemotesObject;
    /** Removes a remote. */
    withoutRemote(name: string): FleetRemotesObject;
    /**
     * Returns the number of values exposed by this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get size(): number;
    /**
     * Reports whether isActive is true for the current value.
     *
     * @param name - Input value for the isActive operation.
     * @returns The computed StarMade-Decoder value.
     */
    isActive(name: string): boolean;
    /**
     * Reports whether has is true for the current value.
     *
     * @param name - Input value for the has operation.
     * @returns The computed StarMade-Decoder value.
     */
    has(name: string): boolean;
    /** All active remote names. */
    get activeNames(): string[];
    /**
     * Encodes in the original wire format; newly constructed values use Java DB format.
     * Incomplete recovery results cannot be rewritten or edited.
     */
    toBytes(): Buffer;
    /** JSON projection retaining map entries, recovery diagnostics and original bytes. */
    toJSON(): {
        remotes: Record<string, boolean>;
        format: 'network' | 'java';
        complete: boolean;
        diagnostics: ReadonlyArray<DecodeDiagnostic>;
        raw?: number[];
    };
    /** Refuses editing or serialization after any recovery omission. */
    private requireComplete;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
}
