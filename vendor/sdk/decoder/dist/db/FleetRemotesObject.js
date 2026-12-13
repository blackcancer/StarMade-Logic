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
import { decodeFleetRemotes, encodeFleetRemotes } from './FleetDb.js';
import { DecodeError } from '../core/DecodeError.js';
/**
 * Represents the FleetRemotesObject model used by StarMade database object parsing.
 */
export class FleetRemotesObject {
    #remotes;
    /** Detached map; mutating the returned snapshot never edits this model. */
    get remotes() { return new Map(this.#remotes); }
    format;
    complete;
    #diagnostics;
    /** Detached diagnostics for an explicitly recovered cell. */
    get diagnostics() { return this.#diagnostics.map(diagnostic => ({ ...diagnostic })); }
    /** Detached bytes of an explicitly incomplete recovery result. */
    #raw;
    /** Detached original recovery bytes, if parsing was incomplete. */
    get raw() { return this.#raw && Buffer.from(this.#raw); }
    /**
     * Creates a FleetRemotesObject instance.
     *
     * @param remotes - Input value for the constructor operation.
     * @param raw - Input value for the constructor operation.
     */
    constructor(remotes, format = 'java', complete = true, diagnostics = [], raw) {
        if (complete)
            encodeFleetRemotes(remotes, format);
        this.#remotes = new Map(remotes);
        this.format = format;
        this.complete = complete;
        this.#diagnostics = diagnostics.map(diagnostic => ({ ...diagnostic }));
        if (raw)
            this.#raw = Buffer.from(raw);
        Object.freeze(this);
    }
    // ── Named constructors ─────────────────────────────────────────────────────
    /**
     * Decodes FLEETS.SAVED_REMOTES bytes.
     * Supports both the network format and Java ObjectOutputStream format (AC ED).
     * Returns an empty instance for null/empty input.
     */
    static fromBytes(data, options = {}) {
        const { remotes, format, complete, diagnostics, raw } = decodeFleetRemotes(data, options);
        return new FleetRemotesObject(remotes, format, complete, diagnostics, raw);
    }
    /** Creates an empty FleetRemotesObject. */
    static empty() {
        return new FleetRemotesObject(new Map());
    }
    /** Creates a FleetRemotesObject from a plain record. */
    static from(entries) {
        return new FleetRemotesObject(new Map(Object.entries(entries)));
    }
    // ── Immutable mutations ────────────────────────────────────────────────────
    /** Sets (or adds) a remote state. */
    withRemote(name, active) {
        this.requireComplete();
        const copy = new Map(this.#remotes);
        copy.set(name, active);
        return new FleetRemotesObject(copy, this.format);
    }
    /** Toggles a remote. Adds it as active if not present. */
    withToggle(name) {
        const current = this.#remotes.get(name) ?? false;
        return this.withRemote(name, !current);
    }
    /** Removes a remote. */
    withoutRemote(name) {
        this.requireComplete();
        if (typeof name !== 'string')
            throw new TypeError('Remote name must be a string');
        const copy = new Map(this.#remotes);
        copy.delete(name);
        return new FleetRemotesObject(copy, this.format);
    }
    // ── Accessors ──────────────────────────────────────────────────────────────
    /**
     * Returns the number of values exposed by this collection.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get size() { return this.#remotes.size; }
    /**
     * Reports whether isActive is true for the current value.
     *
     * @param name - Input value for the isActive operation.
     * @returns The computed StarMade-Decoder value.
     */
    isActive(name) { return this.#remotes.get(name) ?? false; }
    /**
     * Reports whether has is true for the current value.
     *
     * @param name - Input value for the has operation.
     * @returns The computed StarMade-Decoder value.
     */
    has(name) { return this.#remotes.has(name); }
    /** All active remote names. */
    get activeNames() {
        return [...this.#remotes.entries()].filter(([, v]) => v).map(([k]) => k);
    }
    // ── Serialization ──────────────────────────────────────────────────────────
    /**
     * Encodes in the original wire format; newly constructed values use Java DB format.
     * Incomplete recovery results cannot be rewritten or edited.
     */
    toBytes() {
        this.requireComplete();
        return encodeFleetRemotes(new Map(this.#remotes), this.format);
    }
    /** JSON projection retaining map entries, recovery diagnostics and original bytes. */
    toJSON() {
        return { remotes: Object.fromEntries(this.#remotes), format: this.format, complete: this.complete,
            diagnostics: this.diagnostics, raw: this.#raw && [...this.#raw] };
    }
    /** Refuses editing or serialization after any recovery omission. */
    requireComplete() {
        if (!this.complete)
            throw new DecodeError('E_INCOMPLETE', 'Cannot edit or serialize incomplete remote states');
    }
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() {
        if (this.#remotes.size === 0)
            return 'FleetRemotes(empty)';
        const entries = [...this.#remotes.entries()].map(([k, v]) => `${k}=${v}`).join(', ');
        return `FleetRemotes(${entries})`;
    }
}
