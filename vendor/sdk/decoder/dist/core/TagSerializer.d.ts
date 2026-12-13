/**
 * @fileoverview Tag Serializer
 *
 * Provides low-level binary, tag, and serialization primitives used by StarMade file parsers and writers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * TagSerializer — converts a Tag into a human-readable JSON object.
 *
 * Native JSON issues (JSON.stringify(tag)) :
 *   - type: 13 instead of "STRUCT"
 *   - name: null always present for anonymous tags
 *   - size: "0n" and listType: null everywhere — noise
 *   - BigInt crash JSON.stringify
 *   - SERIALIZABLE = blob opaque { factoryId, raw: Uint8Array }
 *
 * Format produit par toObject() :
 * ```json
 * {
 *   "type": "STRUCT",
 *   "name": "PlayerCharacter",           // omitted when null
 *   "children": [                         // for STRUCT/LIST
 *     { "type": "INT", "name": "id", "value": 142 },
 *     { "type": "FLOAT", "name": "speed", "value": 4.0 },
 *     { "type": "SERIALIZABLE", "name": "cs1", "factoryId": 0, "bytes": 110 }
 *   ]
 * }
 * ```
 *
 * Conventions :
 *   - LONG     → string with "n" suffix  : "50000n"
 *   - BYTE_ARRAY → { "bytes": N, "hex": "aabbcc..." } (truncated to 32 bytes)
 *   - SERIALIZABLE → { "factoryId": N, "bytes": N, "hex": "..." }
 *   - STRUCT   → { "type": "STRUCT", "name": ..., "children": [...] }
 *   - LIST     → { "type": "LIST", "name": ..., "elementType": "INT", "items": [...] }
 *   - FINISH   → omitted automatically
 *   - Vecteurs → { "x": ..., "y": ..., "z": ... }
 */
import { Tag } from './Tag.js';
/**
 * Defines the TagObject type used by core binary tag parsing and serialization.
 */
export type TagObject = StructObject | ListObject | PrimitiveObject | SerializableObject | ByteArrayObject;
/**
 * Describes the StructObject data shape used by core binary tag parsing and serialization.
 */
export interface StructObject {
    type: 'STRUCT';
    name?: string;
    children: TagObject[];
}
/**
 * Describes the ListObject data shape used by core binary tag parsing and serialization.
 */
export interface ListObject {
    type: 'LIST';
    name?: string;
    elementType: string;
    items: TagObject[];
}
/**
 * Describes the PrimitiveObject data shape used by core binary tag parsing and serialization.
 */
export interface PrimitiveObject {
    type: string;
    name?: string;
    value: string | number | boolean | VecObject | MatObject;
}
/**
 * Describes the SerializableObject data shape used by core binary tag parsing and serialization.
 */
export interface SerializableObject {
    type: 'SERIALIZABLE';
    name?: string;
    factoryId: number;
    factoryName: string;
    bytes: number;
    hex: string;
}
/**
 * Describes the ByteArrayObject data shape used by core binary tag parsing and serialization.
 */
export interface ByteArrayObject {
    type: 'BYTE_ARRAY';
    name?: string;
    bytes: number;
    hex: string;
}
/**
 * Describes the VecObject data shape used by core binary tag parsing and serialization.
 */
export interface VecObject {
    x: number;
    y: number;
    z: number;
    w?: number;
}
/**
 * Describes the MatObject data shape used by core binary tag parsing and serialization.
 */
export interface MatObject {
    rows: number[][];
}
/**
 * Converts a Tag into a readable plain object.
 * Ready for safe JSON.stringify (BigInt → string).
 */
export declare function toObject(tag: Tag): TagObject;
/**
 * Serializes a Tag to readable JSON (BigInt-safe).
 */
export declare function toJSON(tag: Tag, indent?: number): string;
