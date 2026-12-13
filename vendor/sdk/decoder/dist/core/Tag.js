/**
 * @fileoverview Tag
 *
 * Provides low-level binary, tag, and serialization primitives used by StarMade file parsers and writers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
/**
 * Tag — faithful port of the Java Tag class.
 *
 * NBT-style data hierarchy for StarMade files.
 * Each tag has a type, an optional name, and a typed value.
 *
 * Reference source: org.schema.schine.resource.tag.Tag
 */
import { TagType, TAG_TYPE_NAMES } from './TagType.js';
// ── Constante Java ──────────────────────────────────────────────────────────
/**
 * Defines NULL_STRING for core binary tag parsing and serialization.
 */
export const NULL_STRING = 'null';
// ── Tag class ───────────────────────────────────────────────────────────────
/**
 * Represents the Tag model used by core binary tag parsing and serialization.
 */
export class Tag {
    type;
    name;
    value;
    /** For LIST tags: element type */
    listType;
    /** Byte length read from the stream (optional, diagnostic only) */
    size = 0n;
    /**
     * Creates a Tag instance.
     *
     * @param type - Input value for the constructor operation.
     * @param name - Input value for the constructor operation.
     * @param value - Input value for the constructor operation.
     * @param listType - Input value for the constructor operation.
     */
    constructor(type, name, value, listType) {
        this.type = type;
        this.name = name === NULL_STRING ? null : name;
        this.value = value;
        this.listType = listType ?? null;
    }
    // ── Typed Accessors (matching Java getters) ─────────────────────────
    /**
     * Returns Byte.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getByte() {
        this._assert(TagType.BYTE);
        return this.value;
    }
    /**
     * Returns Short.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getShort() {
        this._assert(TagType.SHORT);
        return this.value;
    }
    /**
     * Returns Int.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getInt() {
        this._assert(TagType.INT);
        return this.value;
    }
    /**
     * Returns Long.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getLong() {
        this._assert(TagType.LONG);
        return this.value;
    }
    /**
     * Returns Float.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getFloat() {
        this._assert(TagType.FLOAT);
        return this.value;
    }
    /**
     * Returns Double.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getDouble() {
        this._assert(TagType.DOUBLE);
        return this.value;
    }
    /**
     * Returns String.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getString() {
        this._assert(TagType.STRING);
        return this.value;
    }
    /**
     * Returns ByteArray.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getByteArray() {
        this._assert(TagType.BYTE_ARRAY);
        return this.value;
    }
    /**
     * Returns Struct.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getStruct() {
        this._assert(TagType.STRUCT);
        return this.value;
    }
    /**
     * Returns List.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getList() {
        this._assert(TagType.LIST);
        return this.value;
    }
    /**
     * Returns Vector3b.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector3b() {
        this._assert(TagType.VECTOR3b);
        return this.value;
    }
    /**
     * Returns Vector3i.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector3i() {
        this._assert(TagType.VECTOR3i);
        return this.value;
    }
    /**
     * Returns Vector3f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector3f() {
        this._assert(TagType.VECTOR3f);
        return this.value;
    }
    /**
     * Returns Vector4f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector4f() {
        this._assert(TagType.VECTOR4f);
        return this.value;
    }
    /**
     * Returns Matrix3f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getMatrix3f() {
        this._assert(TagType.MATRIX3f);
        return this.value;
    }
    /**
     * Returns Matrix4f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getMatrix4f() {
        this._assert(TagType.MATRIX4f);
        return this.value;
    }
    /**
     * Returns Boolean.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getBoolean() {
        return this.getByte() !== 0;
    }
    /**
     * Returns Serializable.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getSerializable() {
        this._assert(TagType.SERIALIZABLE);
        return this.value;
    }
    // ── STRUCT / LIST lookup ───────────────────────────────────────────
    /**
     * Finds the first child tag with the provided name using recursive search.
     * Port of Tag.findTagByName().
     */
    findByName(name) {
        if (this.type !== TagType.LIST && this.type !== TagType.STRUCT)
            return null;
        const subtags = this.value;
        for (const sub of subtags) {
            if (sub.name === name)
                return sub;
            const found = sub.findByName(name);
            if (found)
                return found;
        }
        return null;
    }
    // ── Debug Display ────────────────────────────────────────────────────────
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString() {
        const typeName = TAG_TYPE_NAMES[this.type];
        const valStr = Array.isArray(this.value) ? 'STRUCT/LIST' :
            this.value instanceof Uint8Array ? `[${this.value.length} bytes]` :
                String(this.value);
        return `${typeName}("${this.name ?? ''}"): ${valStr} (size: ${this.size})`;
    }
    /** Indented recursive display matching the Java Tag.print() behavior */
    print(indent = 0) {
        if (this.type === TagType.FINISH)
            return;
        const pad = '   '.repeat(indent);
        const typeName = TAG_TYPE_NAMES[this.type];
        const nameStr = this.name ? `("${this.name}")` : '';
        if (this.type === TagType.BYTE_ARRAY) {
            const b = this.value;
            console.log(`${pad}${typeName}${nameStr}: [${b.length} bytes]`);
        }
        else if (this.type === TagType.LIST) {
            const subtags = this.value;
            const lt = this.listType !== null ? TAG_TYPE_NAMES[this.listType] : '?';
            console.log(`${pad}${typeName}${nameStr}: ${subtags.length} entries of type ${lt}`);
            for (const st of subtags)
                st.print(indent + 1);
            console.log(`${pad}}`);
        }
        else if (this.type === TagType.STRUCT) {
            const subtags = this.value;
            console.log(`${pad}${typeName}${nameStr}: ${subtags.length - 1} entries`);
            console.log(`${pad}{`);
            for (const st of subtags)
                st.print(indent + 1);
            console.log(`${pad}}`);
        }
        else {
            console.log(`${pad}${typeName}${nameStr}: ${this.value}`);
        }
    }
    // ── Private ────────────────────────────────────────────────────────────────
    /**
     * Validates input data for core binary tag parsing and serialization.
     *
     * @param expected - Input value for the _assert operation.
     */
    _assert(expected) {
        if (this.type !== expected) {
            throw new TypeError(`Expected ${TAG_TYPE_NAMES[expected]} but got ${TAG_TYPE_NAMES[this.type]}` +
                (this.name ? ` (tag: "${this.name}")` : ''));
        }
    }
}
/** FINISH singleton matching Java FinishTag.INST */
export const FINISH_TAG = new Tag(TagType.FINISH, null, null);
