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
export var TagType;
(function (TagType) {
    TagType[TagType["FINISH"] = 0] = "FINISH";
    TagType[TagType["BYTE"] = 1] = "BYTE";
    TagType[TagType["SHORT"] = 2] = "SHORT";
    TagType[TagType["INT"] = 3] = "INT";
    TagType[TagType["LONG"] = 4] = "LONG";
    TagType[TagType["FLOAT"] = 5] = "FLOAT";
    TagType[TagType["DOUBLE"] = 6] = "DOUBLE";
    TagType[TagType["BYTE_ARRAY"] = 7] = "BYTE_ARRAY";
    TagType[TagType["STRING"] = 8] = "STRING";
    TagType[TagType["VECTOR3f"] = 9] = "VECTOR3f";
    TagType[TagType["VECTOR3i"] = 10] = "VECTOR3i";
    TagType[TagType["VECTOR3b"] = 11] = "VECTOR3b";
    TagType[TagType["LIST"] = 12] = "LIST";
    TagType[TagType["STRUCT"] = 13] = "STRUCT";
    TagType[TagType["SERIALIZABLE"] = 14] = "SERIALIZABLE";
    TagType[TagType["VECTOR4f"] = 15] = "VECTOR4f";
    TagType[TagType["MATRIX4f"] = 16] = "MATRIX4f";
    TagType[TagType["NOTHING"] = 17] = "NOTHING";
    TagType[TagType["MATRIX3f"] = 18] = "MATRIX3f";
})(TagType || (TagType = {}));
/** Human-readable names for debugging and display, matching Java getTypeString() */
export const TAG_TYPE_NAMES = {
    [TagType.FINISH]: 'TAG_End',
    [TagType.BYTE]: 'TAG_Byte',
    [TagType.SHORT]: 'TAG_Short',
    [TagType.INT]: 'TAG_Int',
    [TagType.LONG]: 'TAG_Long',
    [TagType.FLOAT]: 'TAG_Float',
    [TagType.DOUBLE]: 'TAG_Double',
    [TagType.BYTE_ARRAY]: 'TAG_Byte_Array',
    [TagType.STRING]: 'TAG_String',
    [TagType.VECTOR3f]: 'TAG_Vector3f',
    [TagType.VECTOR3i]: 'TAG_Vector3i',
    [TagType.VECTOR3b]: 'TAG_Vector3b',
    [TagType.LIST]: 'TAG_List',
    [TagType.STRUCT]: 'TAG_Compound',
    [TagType.SERIALIZABLE]: 'TAG_Serializable',
    [TagType.VECTOR4f]: 'TAG_Vector4f',
    [TagType.MATRIX4f]: 'TAG_Matrix4f',
    [TagType.NOTHING]: 'TAG_NOTHING',
    [TagType.MATRIX3f]: 'TAG_Matrix3f',
};
/** Number of valid types */
export const TAG_TYPE_COUNT = 19;
