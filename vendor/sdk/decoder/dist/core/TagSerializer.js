/**
 * @fileoverview Tag Serializer
 *
 * Provides low-level binary, tag, and serialization primitives used by StarMade file parsers and writers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import { TagType, TAG_TYPE_NAMES } from './TagType.js';
// ── SERIALIZABLE factory names ──────────────────────────────────────────
/**
 * Defines FACTORY_NAMES for core binary tag parsing and serialization.
 */
const FACTORY_NAMES = {
    0: 'ControlElementMapper',
    1: 'ElementCountMap',
    2: 'NPCFactionNewsEvent',
    3: 'LongSet',
    4: 'BlockBuffer',
    5: 'Long2Vector3fMap',
    6: 'Long2TransformMap',
};
// ── Conversion ────────────────────────────────────────────────────────────────
/**
 * Converts a Tag into a readable plain object.
 * Ready for safe JSON.stringify (BigInt → string).
 */
export function toObject(tag) {
    const typeName = _shortName(tag.type);
    const name = tag.name ?? undefined;
    switch (tag.type) {
        case TagType.FINISH:
            // Should not be called directly
            return { type: 'FINISH' };
        case TagType.STRUCT: {
            const children = tag.value
                .filter(t => t.type !== TagType.FINISH)
                .map(toObject);
            return name ? { type: 'STRUCT', name, children } : { type: 'STRUCT', children };
        }
        case TagType.LIST: {
            const items = tag.value.map(toObject);
            const elementType = tag.listType !== null ? _shortName(tag.listType) : 'NOTHING';
            return name
                ? { type: 'LIST', name, elementType, items }
                : { type: 'LIST', elementType, items };
        }
        case TagType.LONG: {
            const v = tag.value.toString() + 'n';
            return name ? { type: typeName, name, value: v } : { type: typeName, value: v };
        }
        case TagType.BYTE_ARRAY: {
            const arr = tag.value;
            const hex = _hexTrunc(arr);
            return name
                ? { type: 'BYTE_ARRAY', name, bytes: arr.length, hex }
                : { type: 'BYTE_ARRAY', bytes: arr.length, hex };
        }
        case TagType.SERIALIZABLE: {
            const elem = tag.value;
            const factoryId = elem.factoryId;
            const raw = elem.raw ?? new Uint8Array(0);
            const hex = _hexTrunc(raw);
            const factoryName = FACTORY_NAMES[factoryId] ?? `Unknown(${factoryId})`;
            return name
                ? { type: 'SERIALIZABLE', name, factoryId, factoryName, bytes: raw.length, hex }
                : { type: 'SERIALIZABLE', factoryId, factoryName, bytes: raw.length, hex };
        }
        case TagType.VECTOR3b:
        case TagType.VECTOR3i:
        case TagType.VECTOR3f: {
            const v = tag.value;
            const val = { x: v.x, y: v.y, z: v.z };
            return name ? { type: typeName, name, value: val } : { type: typeName, value: val };
        }
        case TagType.VECTOR4f: {
            const v = tag.value;
            const val = { x: v.x, y: v.y, z: v.z, w: v.w };
            return name ? { type: typeName, name, value: val } : { type: typeName, value: val };
        }
        case TagType.MATRIX3f: {
            const m = tag.value;
            const rows = [
                [m.m00, m.m01, m.m02],
                [m.m10, m.m11, m.m12],
                [m.m20, m.m21, m.m22],
            ];
            return name ? { type: 'MATRIX3f', name, value: { rows } } : { type: 'MATRIX3f', value: { rows } };
        }
        case TagType.MATRIX4f: {
            const m = tag.value;
            const rows = [
                [m.m00, m.m01, m.m02, m.m03],
                [m.m10, m.m11, m.m12, m.m13],
                [m.m20, m.m21, m.m22, m.m23],
                [m.m30, m.m31, m.m32, m.m33],
            ];
            return name ? { type: 'MATRIX4f', name, value: { rows } } : { type: 'MATRIX4f', value: { rows } };
        }
        case TagType.NOTHING:
            return name ? { type: 'NOTHING', name, value: null } : { type: 'NOTHING', value: null };
        default: {
            // BYTE, SHORT, INT, FLOAT, DOUBLE, STRING
            const v = tag.value;
            return name ? { type: typeName, name, value: v } : { type: typeName, value: v };
        }
    }
}
/**
 * Serializes a Tag to readable JSON (BigInt-safe).
 */
export function toJSON(tag, indent = 2) {
    return JSON.stringify(toObject(tag), null, indent);
}
// ── Helpers ───────────────────────────────────────────────────────────────────
/** Short type name (without the "TAG_" prefix). */
function _shortName(type) {
    return TAG_TYPE_NAMES[type].replace('TAG_', '');
}
/** Hex truncated to 32 bytes with "..." when longer. */
function _hexTrunc(arr, maxBytes = 32) {
    const slice = arr.slice(0, maxBytes);
    const hex = Buffer.from(slice).toString('hex');
    return arr.length > maxBytes ? hex + '…' : hex;
}
