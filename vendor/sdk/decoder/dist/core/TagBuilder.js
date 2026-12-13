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
import { Tag, FINISH_TAG } from './Tag.js';
import { TagType } from './TagType.js';
import { Vector3b, Vector3i, Vector3f, Vector4f } from '../types/Vectors.js';
// ── Factories statiques ───────────────────────────────────────────────────────
/**
 * Factory namespace for concise Tag creation.
 * Port of the Java static methods Tag.getXxxTag() + new Tag(Type.XXX, name, value).
 */
export const Tags = {
    // ── Primitives ──────────────────────────────────────────────────────────────
    /** Creates a TAG_Byte (int8). Accepts signed values (-128 to 127) or unsigned values (0 to 255). */
    byte(name, value) {
        // Normalize to signed int8: -128..127
        const signed = value > 127 ? value - 256 : value;
        return new Tag(TagType.BYTE, name, signed);
    },
    /** Creates a TAG_Byte from a boolean (1 or 0). */
    bool(name, value) {
        return new Tag(TagType.BYTE, name, value ? 1 : 0);
    },
    /** Creates a TAG_Short (int16). */
    short(name, value) {
        return new Tag(TagType.SHORT, name, value);
    },
    /** Creates a TAG_Int (int32). */
    int(name, value) {
        return new Tag(TagType.INT, name, value);
    },
    /** Creates a TAG_Long (int64). */
    long(name, value) {
        if (typeof value === 'number' && !Number.isSafeInteger(value))
            throw new RangeError('LONG number inputs must be safe integers; use bigint');
        return new Tag(TagType.LONG, name, typeof value === 'number' ? BigInt(value) : value);
    },
    /** Creates a TAG_Float (float32). */
    float(name, value) {
        return new Tag(TagType.FLOAT, name, value);
    },
    /** Creates a TAG_Double (float64). */
    double(name, value) {
        return new Tag(TagType.DOUBLE, name, value);
    },
    /** Creates a TAG_String. */
    string(name, value) {
        return new Tag(TagType.STRING, name, value);
    },
    /** Creates a TAG_Byte_Array. */
    byteArray(name, value) {
        const arr = value instanceof Uint8Array ? value : new Uint8Array(value);
        return new Tag(TagType.BYTE_ARRAY, name, arr);
    },
    /** Creates a TAG_Nothing with no payload. */
    nothing(name) {
        return new Tag(TagType.NOTHING, name, null);
    },
    // ── Vecteurs & matrices ────────────────────────────────────────────────────
    /** Creates a TAG_Vector3b. */
    vector3b(name, x, y, z) {
        return new Tag(TagType.VECTOR3b, name, new Vector3b(x, y, z));
    },
    /** Creates a TAG_Vector3i. */
    vector3i(name, x, y, z) {
        return new Tag(TagType.VECTOR3i, name, new Vector3i(x, y, z));
    },
    /** Creates a TAG_Vector3f. */
    vector3f(name, x, y, z) {
        return new Tag(TagType.VECTOR3f, name, new Vector3f(x, y, z));
    },
    /** Creates a TAG_Vector4f. */
    vector4f(name, x, y, z, w) {
        return new Tag(TagType.VECTOR4f, name, new Vector4f(x, y, z, w));
    },
    /** Creates a TAG_Matrix3f. */
    matrix3f(name, m) {
        return new Tag(TagType.MATRIX3f, name, m);
    },
    /** Creates a TAG_Matrix4f. */
    matrix4f(name, m) {
        return new Tag(TagType.MATRIX4f, name, m);
    },
    // ── Conteneurs ─────────────────────────────────────────────────────────────
    /**
     * Creates a TAG_Compound (STRUCT) with the provided child tags.
     * FINISH_TAG is automatically appended at the end of the list.
     */
    struct(name, children) {
        const all = [...children.filter(t => t.type !== TagType.FINISH), FINISH_TAG];
        return new Tag(TagType.STRUCT, name, all);
    },
    /**
     * Creates a homogeneous TAG_List.
     * All elements must have the same type.
     */
    list(name, items) {
        if (items.length === 0) {
            return new Tag(TagType.LIST, name, [], TagType.NOTHING);
        }
        const listType = items[0].type;
        if (!items.every(t => t.type === listType)) {
            throw new TypeError('All LIST elements must have the same type');
        }
        return new Tag(TagType.LIST, name, items, listType);
    },
    /**
     * Creates a TAG_List of STRUCT values, the most common case.
     */
    listOfStructs(name, items) {
        return Tags.list(name, items);
    },
    // ── Updates ──────────────────────────────────────────────────────────
    /**
     * Replaces or adds a named field in an existing STRUCT.
     * Returns a new immutable Tag.
     *
     * @example
     * const updated = Tags.setField(playerTag, 'factionId', Tags.int('factionId', 42));
     */
    setField(struct, fieldName, newValue) {
        if (struct.type !== TagType.STRUCT) {
            throw new TypeError(`setField: expected STRUCT, got ${struct.type}`);
        }
        const children = struct.getStruct();
        const idx = children.findIndex(t => t.name === fieldName && t.type !== TagType.FINISH);
        let newChildren;
        if (idx >= 0) {
            // Replacement
            newChildren = [...children];
            newChildren[idx] = newValue;
        }
        else {
            // Insert before FINISH
            const withoutFinish = children.filter(t => t.type !== TagType.FINISH);
            newChildren = [...withoutFinish, newValue, FINISH_TAG];
        }
        return new Tag(TagType.STRUCT, struct.name, newChildren);
    },
    /**
     * Removes a named field from a STRUCT.
     * Returns a new immutable Tag.
     */
    removeField(struct, fieldName) {
        if (struct.type !== TagType.STRUCT) {
            throw new TypeError(`removeField: expected STRUCT, got ${struct.type}`);
        }
        const newChildren = struct.getStruct().filter(t => t.name !== fieldName || t.type === TagType.FINISH);
        return new Tag(TagType.STRUCT, struct.name, newChildren);
    },
    /**
     * Creates a copy of a Tag with a new name.
     */
    rename(tag, newName) {
        return new Tag(tag.type, newName, tag.value, tag.listType ?? undefined);
    },
    /**
     * Creates a copy of a Tag with a new value.
     */
    withValue(tag, newValue) {
        return new Tag(tag.type, tag.name, newValue, tag.listType ?? undefined);
    },
    /**
     * Merges several fields into an existing STRUCT, equivalent to multiple setField calls.
     * Returns a new Tag.
     */
    mergeFields(struct, fields) {
        let result = struct;
        for (const field of fields) {
            if (field.name)
                result = Tags.setField(result, field.name, field);
        }
        return result;
    },
    // ── Typed reads safe ─────────────────────────────────────────────────────
    /**
     * Reads a field from a STRUCT by name, with a default value when absent.
     */
    getInt(struct, name, def = 0) {
        return struct.findByName(name)?.getInt() ?? def;
    },
    getLong(struct, name, def = 0n) {
        return struct.findByName(name)?.getLong() ?? def;
    },
    getString(struct, name, def = '') {
        return struct.findByName(name)?.getString() ?? def;
    },
    getByte(struct, name, def = 0) {
        return struct.findByName(name)?.getByte() ?? def;
    },
    getFloat(struct, name, def = 0) {
        return struct.findByName(name)?.getFloat() ?? def;
    },
    getBool(struct, name, def = false) {
        const t = struct.findByName(name);
        return t ? t.getByte() !== 0 : def;
    },
};
// ── StructBuilder — API fluente ───────────────────────────────────────────────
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
export class StructBuilder {
    _name;
    _children = [];
    /**
     * Creates a StructBuilder instance.
     *
     * @param name - Input value for the constructor operation.
     */
    constructor(name = null) {
        this._name = name;
    }
    /** Adds a child tag. */
    add(tag) {
        this._children.push(tag);
        return this;
    }
    /** Adds a tag conditionally. */
    addIf(condition, tag) {
        if (condition)
            this._children.push(tag);
        return this;
    }
    /** Adds multiple tags. */
    addAll(tags) {
        this._children.push(...tags);
        return this;
    }
    /** Builds the final STRUCT Tag with an automatic FINISH_TAG. */
    build() {
        return Tags.struct(this._name, this._children);
    }
}
// ── ListBuilder ───────────────────────────────────────────────────────────────
/**
 * Fluent builder for constructing a homogeneous LIST.
 */
export class ListBuilder {
    _name;
    _items = [];
    /**
     * Creates a ListBuilder instance.
     *
     * @param name - Input value for the constructor operation.
     */
    constructor(name = null) {
        this._name = name;
    }
    /**
     * Handles the add operation used by core binary tag parsing and serialization.
     *
     * @param tag - Input value for the add operation.
     * @returns The computed StarMade-Decoder value.
     */
    add(tag) {
        this._items.push(tag);
        return this;
    }
    /**
     * Handles the addAll operation used by core binary tag parsing and serialization.
     *
     * @param tags - Input value for the addAll operation.
     * @returns The computed StarMade-Decoder value.
     */
    addAll(tags) {
        this._items.push(...tags);
        return this;
    }
    /**
     * Builds a value for core binary tag parsing and serialization.
     *
     * @returns The computed StarMade-Decoder value.
     */
    build() {
        return Tags.list(this._name, this._items);
    }
}
