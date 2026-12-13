/**
 * @fileoverview Tag Type
 *
 * Provides low-level binary, tag, and serialization primitives used by StarMade file parsers and writers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * TagType — exact port of the Java Tag.Type enum
 *
 * Ordinals match the bytes on the binary wire.
 * Source: org.schema.schine.resource.tag.Tag.Type
 */
export declare enum TagType {
    FINISH = 0,
    BYTE = 1,
    SHORT = 2,
    INT = 3,
    LONG = 4,
    FLOAT = 5,
    DOUBLE = 6,
    BYTE_ARRAY = 7,
    STRING = 8,
    VECTOR3f = 9,
    VECTOR3i = 10,
    VECTOR3b = 11,
    LIST = 12,
    STRUCT = 13,
    SERIALIZABLE = 14,
    VECTOR4f = 15,
    MATRIX4f = 16,
    NOTHING = 17,
    MATRIX3f = 18
}
/** Human-readable names for debugging and display, matching Java getTypeString() */
export declare const TAG_TYPE_NAMES: Record<TagType, string>;
/** Number of valid types */
export declare const TAG_TYPE_COUNT = 19;
