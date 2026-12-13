/**
 * @fileoverview Tag Builder
 *
 * Provides low-level binary, tag, and serialization primitives used by StarMade file parsers and writers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * TagBuilder — fluent API for creating and modifying StarMade Tag trees.
 *
 * Complements the immutable Tag class with static factories
 * and fluent builders for STRUCTs and LISTs.
 *
 * Inspired by the Java Tag API with modern TypeScript ergonomics.
 *
 * @example
 * ```ts
 * // Create a simple tag
 * const t = Tags.int('health', 100);
 * const s = Tags.string('name', 'Explorer');
 *
 * // Create a complete STRUCT
 * const ship = Tags.struct('Ship', [
 *   Tags.string('name', 'Explorer'),
 *   Tags.int('factionId', 0),
 *   Tags.vector3i('sector', 4, 4, 4),
 * ]);
 *
 * // Modify a value in an existing STRUCT
 * const modified = Tags.setField(shipTag, 'factionId', Tags.int('factionId', 42));
 *
 * // Serialize
 * const buf = writeTo(ship);
 * ```
 */
import { Tag, TagValue } from './Tag.js';
import { Matrix3f, Matrix4f } from '../types/Matrices.js';
/**
 * Factory namespace for concise Tag creation.
 * Port of the Java static methods Tag.getXxxTag() + new Tag(Type.XXX, name, value).
 */
export declare const Tags: {
    /** Creates a TAG_Byte (int8). Accepts signed values (-128 to 127) or unsigned values (0 to 255). */
    byte(name: string | null, value: number): Tag;
    /** Creates a TAG_Byte from a boolean (1 or 0). */
    bool(name: string | null, value: boolean): Tag;
    /** Creates a TAG_Short (int16). */
    short(name: string | null, value: number): Tag;
    /** Creates a TAG_Int (int32). */
    int(name: string | null, value: number): Tag;
    /** Creates a TAG_Long (int64). */
    long(name: string | null, value: bigint | number): Tag;
    /** Creates a TAG_Float (float32). */
    float(name: string | null, value: number): Tag;
    /** Creates a TAG_Double (float64). */
    double(name: string | null, value: number): Tag;
    /** Creates a TAG_String. */
    string(name: string | null, value: string): Tag;
    /** Creates a TAG_Byte_Array. */
    byteArray(name: string | null, value: Uint8Array | number[]): Tag;
    /** Creates a TAG_Nothing with no payload. */
    nothing(name: string | null): Tag;
    /** Creates a TAG_Vector3b. */
    vector3b(name: string | null, x: number, y: number, z: number): Tag;
    /** Creates a TAG_Vector3i. */
    vector3i(name: string | null, x: number, y: number, z: number): Tag;
    /** Creates a TAG_Vector3f. */
    vector3f(name: string | null, x: number, y: number, z: number): Tag;
    /** Creates a TAG_Vector4f. */
    vector4f(name: string | null, x: number, y: number, z: number, w: number): Tag;
    /** Creates a TAG_Matrix3f. */
    matrix3f(name: string | null, m: Matrix3f): Tag;
    /** Creates a TAG_Matrix4f. */
    matrix4f(name: string | null, m: Matrix4f): Tag;
    /**
     * Creates a TAG_Compound (STRUCT) with the provided child tags.
     * FINISH_TAG is automatically appended at the end of the list.
     */
    struct(name: string | null, children: Tag[]): Tag;
    /**
     * Creates a homogeneous TAG_List.
     * All elements must have the same type.
     */
    list(name: string | null, items: Tag[]): Tag;
    /**
     * Creates a TAG_List of STRUCT values, the most common case.
     */
    listOfStructs(name: string | null, items: Tag[]): Tag;
    /**
     * Replaces or adds a named field in an existing STRUCT.
     * Returns a new immutable Tag.
     *
     * @example
     * const updated = Tags.setField(playerTag, 'factionId', Tags.int('factionId', 42));
     */
    setField(struct: Tag, fieldName: string, newValue: Tag): Tag;
    /**
     * Removes a named field from a STRUCT.
     * Returns a new immutable Tag.
     */
    removeField(struct: Tag, fieldName: string): Tag;
    /**
     * Creates a copy of a Tag with a new name.
     */
    rename(tag: Tag, newName: string | null): Tag;
    /**
     * Creates a copy of a Tag with a new value.
     */
    withValue(tag: Tag, newValue: TagValue): Tag;
    /**
     * Merges several fields into an existing STRUCT, equivalent to multiple setField calls.
     * Returns a new Tag.
     */
    mergeFields(struct: Tag, fields: Tag[]): Tag;
    /**
     * Reads a field from a STRUCT by name, with a default value when absent.
     */
    getInt(struct: Tag, name: string, def?: number): number;
    getLong(struct: Tag, name: string, def?: bigint): bigint;
    getString(struct: Tag, name: string, def?: string): string;
    getByte(struct: Tag, name: string, def?: number): number;
    getFloat(struct: Tag, name: string, def?: number): number;
    getBool(struct: Tag, name: string, def?: boolean): boolean;
};
/**
 * Fluent builder for constructing a STRUCT step by step.
 *
 * @example
 * ```ts
 * const tag = new StructBuilder('PlayerCharacter')
 *   .add(Tags.int('id', 142))
 *   .add(Tags.float('speed', 4.0))
 *   .add(Tags.string('name', 'InitSysRev'))
 *   .build();
 * ```
 */
export declare class StructBuilder {
    private readonly _name;
    private readonly _children;
    /**
     * Creates a StructBuilder instance.
     *
     * @param name - Input value for the constructor operation.
     */
    constructor(name?: string | null);
    /** Adds a child tag. */
    add(tag: Tag): this;
    /** Adds a tag conditionally. */
    addIf(condition: boolean, tag: Tag): this;
    /** Adds multiple tags. */
    addAll(tags: Tag[]): this;
    /** Builds the final STRUCT Tag with an automatic FINISH_TAG. */
    build(): Tag;
}
/**
 * Fluent builder for constructing a homogeneous LIST.
 */
export declare class ListBuilder {
    private readonly _name;
    private readonly _items;
    /**
     * Creates a ListBuilder instance.
     *
     * @param name - Input value for the constructor operation.
     */
    constructor(name?: string | null);
    /**
     * Handles the add operation used by core binary tag parsing and serialization.
     *
     * @param tag - Input value for the add operation.
     * @returns The computed StarMade-Decoder value.
     */
    add(tag: Tag): this;
    /**
     * Handles the addAll operation used by core binary tag parsing and serialization.
     *
     * @param tags - Input value for the addAll operation.
     * @returns The computed StarMade-Decoder value.
     */
    addAll(tags: Tag[]): this;
    /**
     * Builds a value for core binary tag parsing and serialization.
     *
     * @returns The computed StarMade-Decoder value.
     */
    build(): Tag;
}
