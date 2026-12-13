/** @fileoverview Player-state format view with positional, field-preserving immutable edits. */
import { Tag } from '../core/Tag.js';
import type { TagReadOptions } from '../core/TagParser.js';
import type { Vector3i, Vector3f } from '../types/Vectors.js';
/** A lossless player-state file view; domain policies remain the consumer's responsibility. */
export declare class PlayerState {
    private readonly file;
    readonly credits: bigint;
    readonly currentSector: Vector3i | null;
    readonly logoutSector: Vector3i | null;
    readonly logoutLocalPos: Vector3f | null;
    readonly lastLogin: bigint;
    readonly lastLogout: bigint;
    readonly hasCreativeMode: boolean;
    readonly lastEnteredEntity: string;
    readonly factionId: number;
    readonly factionSuspended: number;
    /** @deprecated The pFac slot is suspension state, not a member rank; use factionSuspended. */
    get factionRank(): number;
    /** Derives immutable values exclusively from the stored root, avoiding inconsistent parallel state. */
    private constructor();
    /** Checks present optional values instead of substituting corrupt fields. */
    private static optional;
    /** Edits the real credit slot even when its stored name is absent or noncanonical. */
    withCredits(credits: bigint): PlayerState;
    /** Edits the existing creative flag without silently ignoring a missing legacy field. */
    withCreativeMode(enabled: boolean): PlayerState;
    /** Updates the stored faction and suspension state, retaining extensions and field names. */
    withFaction(id: number, suspended?: number): PlayerState;
    /** Constructs a revised view only after the edited tree passes limits and schema checks. */
    private updated;
    /** Detached complete Tag, including unknown fields. */
    toTag(): Tag;
    /** Exact original bytes when unchanged or reverted. */
    toBuffer(): Buffer;
    /** Reads a detached tree with explicit traversal and output limits. */
    static fromTag(root: Tag, options?: TagReadOptions): PlayerState;
    /** Opens a file without losing compression, version or trailing bytes. */
    static fromBuffer(data: Uint8Array, options?: TagReadOptions): PlayerState;
    /** JSON projection with exact decimal 64-bit values. */
    toJSON(): object;
    /** Human-readable file summary. */
    toString(): string;
}
