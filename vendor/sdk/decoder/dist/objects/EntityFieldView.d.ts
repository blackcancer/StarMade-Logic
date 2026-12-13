/**
 * @fileoverview StarMade .ent high-level field views
 *
 * These views are aligned with StarMade-Open toTagStructure()/fromTagStructure()
 * slot order. They intentionally expose plain JS values instead of raw Tag
 * instances, so callers can inspect every stored .ent element without depending
 * on the low-level tag tree.
 */
import { Tag } from '../core/Tag.js';
/**
 * Describes the EntityFieldSchemaEntry data shape used by high-level StarMade object modelling.
 */
export interface EntityFieldSchemaEntry {
    readonly key: string;
    readonly description?: string;
}
/**
 * Describes the SerializableFieldValue data shape used by high-level StarMade object modelling.
 */
export interface SerializableFieldValue {
    readonly factoryId: number;
    readonly factoryName: string;
    readonly byteLength: number;
    readonly decoded: unknown;
}
/**
 * Describes the ByteArrayFieldValue data shape used by high-level StarMade object modelling.
 */
export interface ByteArrayFieldValue {
    readonly byteLength: number;
    readonly hexPreview: string;
}
/**
 * Defines the EntityFieldValue type used by high-level StarMade object modelling.
 */
export type EntityFieldValue = null | boolean | number | bigint | string | readonly EntityFieldValue[] | {
    readonly [key: string]: EntityFieldValue;
} | SerializableFieldValue | ByteArrayFieldValue;
/**
 * Describes the EntityFieldView data shape used by high-level StarMade object modelling.
 */
export interface EntityFieldView {
    readonly index: number;
    readonly key: string;
    readonly description?: string;
    readonly tagName: string | null;
    readonly tagType: string;
    readonly present: boolean;
    readonly value: EntityFieldValue;
}
/**
 * Defines the EntityFieldSchema type used by high-level StarMade object modelling.
 */
export type EntityFieldSchema = readonly EntityFieldSchemaEntry[];
/**
 * Defines the EntityFieldSetter type used by high-level StarMade object modelling.
 */
export type EntityFieldSetter<TParent> = (value: unknown, field: EntityField<TParent>) => TParent;
/**
 * Defines the EntityFieldSetterMap type used by high-level StarMade object modelling.
 */
export type EntityFieldSetterMap<TParent> = Readonly<Record<string, EntityFieldSetter<TParent>>>;
/**
 * High-level .ent field object.
 *
 * The field carries only display-safe values. When a setter is attached by an
 * owning entity, withValue()/setValue() returns a new immutable owner instance.
 */
export declare class EntityField<TParent = never> implements EntityFieldView {
    readonly index: number;
    readonly key: string;
    readonly description?: string;
    readonly tagName: string | null;
    readonly tagType: string;
    readonly present: boolean;
    readonly value: EntityFieldValue;
    private readonly _setter?;
    /**
     * Creates a EntityField instance.
     *
     * @param view - Input value for the constructor operation.
     * @param setter - Input value for the constructor operation.
     */
    constructor(view: EntityFieldView, setter?: EntityFieldSetter<TParent>);
    /**
     * Reports whether canSet is true for the current value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    get canSet(): boolean;
    /**
     * Returns a copy updated with Value.
     *
     * @param value - Input value for the withValue operation.
     * @returns The computed StarMade-Decoder value.
     */
    withValue(value: unknown): TParent;
    /**
     * Stores Value.
     *
     * @param value - Input value for the setValue operation.
     * @returns The computed StarMade-Decoder value.
     */
    setValue(value: unknown): TParent;
    /**
     * Builds a JSON-safe representation of this value.
     *
     * @returns The computed StarMade-Decoder value.
     */
    toJSON(): EntityFieldView & {
        readonly canSet: boolean;
    };
}
/**
 * Defines TRANSFORMABLE_FIELD_SCHEMA for high-level StarMade object modelling.
 */
export declare const TRANSFORMABLE_FIELD_SCHEMA: EntityFieldSchema;
/**
 * Defines PLAYER_CHARACTER_FIELD_SCHEMA for high-level StarMade object modelling.
 */
export declare const PLAYER_CHARACTER_FIELD_SCHEMA: EntityFieldSchema;
/**
 * Defines PLAYER_STATE_FIELD_SCHEMA for high-level StarMade object modelling.
 */
export declare const PLAYER_STATE_FIELD_SCHEMA: EntityFieldSchema;
/**
 * Defines SEGMENT_CONTROLLER_FIELD_SCHEMA for high-level StarMade object modelling.
 */
export declare const SEGMENT_CONTROLLER_FIELD_SCHEMA: EntityFieldSchema;
/**
 * Defines MANAGER_CONTAINER_FIELD_SCHEMA for high-level StarMade object modelling.
 */
export declare const MANAGER_CONTAINER_FIELD_SCHEMA: EntityFieldSchema;
/**
 * Builds EntityFieldViews for high-level StarMade object modelling.
 *
 * @param tags - Input value for the buildEntityFieldViews operation.
 * @param schema - Input value for the buildEntityFieldViews operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function buildEntityFieldViews(tags: readonly Tag[], schema: EntityFieldSchema): EntityField[];
/**
 * Builds EditableEntityFields for high-level StarMade object modelling.
 *
 * @param tags - Input value for the buildEditableEntityFields operation.
 * @param schema - Input value for the buildEditableEntityFields operation.
 * @param setters - Input value for the buildEditableEntityFields operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function buildEditableEntityFields<TParent = never>(tags: readonly Tag[], schema: EntityFieldSchema, setters?: EntityFieldSetterMap<TParent>): EntityField<TParent>[];
/**
 * Converts this value to EntityFieldView.
 *
 * @param index - Input value for the toEntityFieldView operation.
 * @param spec - Input value for the toEntityFieldView operation.
 * @param tag - Input value for the toEntityFieldView operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function toEntityFieldView(index: number, spec: EntityFieldSchemaEntry, tag: Tag | undefined): EntityFieldView;
/**
 * Handles the tagValueToFieldValue operation used by high-level StarMade object modelling.
 *
 * @param tag - Input value for the tagValueToFieldValue operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function tagValueToFieldValue(tag: Tag): EntityFieldValue;
/**
 * Handles the fieldValueAsNumber operation used by high-level StarMade object modelling.
 *
 * @param value - Input value for the fieldValueAsNumber operation.
 * @param key - Input value for the fieldValueAsNumber operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function fieldValueAsNumber(value: unknown, key: string): number;
/**
 * Handles the fieldValueAsInteger operation used by high-level StarMade object modelling.
 *
 * @param value - Input value for the fieldValueAsInteger operation.
 * @param key - Input value for the fieldValueAsInteger operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function fieldValueAsInteger(value: unknown, key: string): number;
/**
 * Handles the fieldValueAsBigInt operation used by high-level StarMade object modelling.
 *
 * @param value - Input value for the fieldValueAsBigInt operation.
 * @param key - Input value for the fieldValueAsBigInt operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function fieldValueAsBigInt(value: unknown, key: string): bigint;
/**
 * Handles the fieldValueAsString operation used by high-level StarMade object modelling.
 *
 * @param value - Input value for the fieldValueAsString operation.
 * @param key - Input value for the fieldValueAsString operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function fieldValueAsString(value: unknown, key: string): string;
/**
 * Handles the fieldValueAsBoolean operation used by high-level StarMade object modelling.
 *
 * @param value - Input value for the fieldValueAsBoolean operation.
 * @param key - Input value for the fieldValueAsBoolean operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function fieldValueAsBoolean(value: unknown, key: string): boolean;
