/** @fileoverview Immutable serialized sector coordinates and full 16-component entity matrices; no geometry calculations. */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
import { TagModelFile } from '../../core/TagModelFile.js';
/** Named matrix slots in the persisted row-major order, including the four previously discarded values. */
declare const slots: readonly ["m00", "m01", "m02", "m03", "m10", "m11", "m12", "m13", "m20", "m21", "m22", "m23", "originX", "originY", "originZ", "m33"];
/** Serializable edits; these are stored coordinates, with no normalization or matrix arithmetic. */
export type EntityTransformChanges = Partial<Record<typeof slots[number], number>>;
/** An immutable signed-int32 sector coordinate retaining its source name and limits. */
export declare class SectorPosition {
    #private;
    readonly x: number;
    readonly y: number;
    readonly z: number;
    /** Creates a validated coordinate; an internal source carries the original name across edits. */
    constructor(x: number, y: number, z: number, options?: TagReadOptions, source?: TagModelFile);
    static readonly ZERO: SectorPosition;
    /** Snapshots a VECTOR3i Tag, rejecting wrong types and out-of-range coordinates. */
    static fromTag(tag: Tag, options?: TagReadOptions): SectorPosition;
    /** Creates a coordinate from three signed-int32 values. */
    static fromValues(x: number, y: number, z: number, options?: TagReadOptions): SectorPosition;
    /** Returns a detached Tag, retaining its name unless explicitly overridden. */
    toTag(name?: string | null): Tag;
    /** Changes only supplied coordinate values and retains source naming and resource limits. */
    with(changes: Partial<{
        x: number;
        y: number;
        z: number;
    }>): SectorPosition;
    /** Compares serialized coordinates. */
    equals(other: SectorPosition): boolean;
    /** Diagnostic representation. */
    toString(): string;
}
/** Immutable LIST/FLOAT or MATRIX4f value preserving all sixteen wire components. */
export declare class EntityTransform {
    #private;
    readonly originX: number;
    readonly originY: number;
    readonly originZ: number;
    readonly m00: number;
    readonly m01: number;
    readonly m02: number;
    readonly m03: number;
    readonly m10: number;
    readonly m11: number;
    readonly m12: number;
    readonly m13: number;
    readonly m20: number;
    readonly m21: number;
    readonly m22: number;
    readonly m23: number;
    readonly m33: number;
    /** Creates the existing twelve-value projection with canonical remaining values (0,0,0,1). */
    constructor(originX: number, originY: number, originZ: number, m00: number, m01: number, m02: number, m10: number, m11: number, m12: number, m20: number, m21: number, m22: number, options?: TagReadOptions, source?: TagModelFile);
    static readonly IDENTITY: EntityTransform;
    /** Copies a strictly typed sixteen-float LIST. */
    static fromMatrix4fList(tag: Tag, options?: TagReadOptions): EntityTransform;
    /** Copies a MATRIX4f without changing its four non-projected components. */
    static fromMatrix4fTag(tag: Tag, options?: TagReadOptions): EntityTransform;
    /** Constructs a validated projection around an immutable complete wire value. */
    private static read;
    /** Emits the original wire variant, with a detached mutable Tag tree. */
    toTag(name?: string | null): Tag;
    /** Explicitly converts all sixteen stored values to a FLOAT LIST. */
    toMatrix4fList(name?: string | null): Tag;
    /** Explicitly converts all sixteen stored values to MATRIX4f. */
    toMatrix4fTag(name?: string | null): Tag;
    /** Changes supplied scalar components while retaining every other value and the source wire variant. */
    with(changes: EntityTransformChanges): EntityTransform;
    /** Diagnostic representation. */
    toString(): string;
}
export {};
