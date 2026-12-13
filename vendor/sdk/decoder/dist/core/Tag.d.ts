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
import { TagType } from './TagType.js';
import { Vector3b, Vector3i, Vector3f, Vector4f } from '../types/Vectors.js';
import { Matrix3f, Matrix4f } from '../types/Matrices.js';
import type { SerializableTagElement } from '../serializable/SerializableTagElement.js';
/**
 * Defines the TagValue type used by core binary tag parsing and serialization.
 */
export type TagValue = null | number | bigint | string | Uint8Array | Vector3b | Vector3i | Vector3f | Vector4f | Matrix3f | Matrix4f | Tag[] | SerializableTagElement;
/**
 * Defines NULL_STRING for core binary tag parsing and serialization.
 */
export declare const NULL_STRING = "null";
/**
 * Represents the Tag model used by core binary tag parsing and serialization.
 */
export declare class Tag {
    readonly type: TagType;
    readonly name: string | null;
    readonly value: TagValue;
    /** For LIST tags: element type */
    readonly listType: TagType | null;
    /** Byte length read from the stream (optional, diagnostic only) */
    size: bigint;
    /**
     * Creates a Tag instance.
     *
     * @param type - Input value for the constructor operation.
     * @param name - Input value for the constructor operation.
     * @param value - Input value for the constructor operation.
     * @param listType - Input value for the constructor operation.
     */
    constructor(type: TagType, name: string | null, value: TagValue, listType?: TagType);
    /**
     * Returns Byte.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getByte(): number;
    /**
     * Returns Short.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getShort(): number;
    /**
     * Returns Int.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getInt(): number;
    /**
     * Returns Long.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getLong(): bigint;
    /**
     * Returns Float.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getFloat(): number;
    /**
     * Returns Double.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getDouble(): number;
    /**
     * Returns String.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getString(): string;
    /**
     * Returns ByteArray.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getByteArray(): Uint8Array;
    /**
     * Returns Struct.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getStruct(): Tag[];
    /**
     * Returns List.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getList(): Tag[];
    /**
     * Returns Vector3b.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector3b(): Vector3b;
    /**
     * Returns Vector3i.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector3i(): Vector3i;
    /**
     * Returns Vector3f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector3f(): Vector3f;
    /**
     * Returns Vector4f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getVector4f(): Vector4f;
    /**
     * Returns Matrix3f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getMatrix3f(): Matrix3f;
    /**
     * Returns Matrix4f.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getMatrix4f(): Matrix4f;
    /**
     * Returns Boolean.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getBoolean(): boolean;
    /**
     * Returns Serializable.
     *
     * @returns The computed StarMade-Decoder value.
     */
    getSerializable(): SerializableTagElement;
    /**
     * Finds the first child tag with the provided name using recursive search.
     * Port of Tag.findTagByName().
     */
    findByName(name: string): Tag | null;
    /**
     * Builds the diagnostic string representation for this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toString(): string;
    /** Indented recursive display matching the Java Tag.print() behavior */
    print(indent?: number): void;
    /**
     * Validates input data for core binary tag parsing and serialization.
     *
     * @param expected - Input value for the _assert operation.
     */
    private _assert;
}
/** FINISH singleton matching Java FinishTag.INST */
export declare const FINISH_TAG: Tag;
