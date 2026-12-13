/**
 * @fileoverview Server Config
 *
 * Handles StarMade configuration data with typed accessors, immutable updates, and serialization helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { SMToolConfig } from './SMToolConfig.js';
import { type FormatLimits } from '../core/FormatLimits.js';
/**
 * Defines the ConfigValueType type used by StarMade configuration loading, editing, and metadata enrichment.
 */
export type ConfigValueType = 'string' | 'boolean' | 'number' | 'float';
/** Exact kind of accepted game setting. */
export type ConfigValueKind = 'string' | 'boolean' | 'int' | 'long' | 'float' | 'enum';
/** Settings group used by the game. */
export type ConfigCategory = 'database' | 'game' | 'npc' | 'network' | 'performance' | 'debug' | 'experimental';
/**
 * Describes the ConfigEntryMeta data shape used by StarMade configuration loading, editing, and metadata enrichment.
 */
export interface ConfigEntryMeta {
    /** SDK accessor type; integers and long integers both use safe JS numbers. */
    readonly type: ConfigValueType;
    /** Exact game value kind, including integer versus long and string versus enum. */
    readonly kind: ConfigValueKind;
    /** Game initial value before reading server.cfg. */
    readonly default: string | boolean | number;
    /** Inclusive numeric lower bound; absent for booleans and strings. */
    readonly min?: number;
    /** Inclusive numeric upper bound; absent for booleans and strings. */
    readonly max?: number;
    /** Accepted boolean or enum values; absent for numeric and free text fields. */
    readonly choices?: readonly (string | boolean)[];
    /** Game settings group. */
    readonly category: ConfigCategory;
    /** Explanation supplied by the game reference. */
    readonly description: string;
}
/** Current StarMade-Open server settings at e5a3b49; 210 active keys. */
export declare const SERVER_CONFIG_SCHEMA: Readonly<Record<string, ConfigEntryMeta>>;
/** Exact game source revision used to qualify the public settings schema. */
export declare const SERVER_CONFIG_SCHEMA_SOURCE = "e5a3b49d86943c4d618cea6512e28fa0b95901df";
/**
 * Defines the ConfigValue type used by StarMade configuration loading, editing, and metadata enrichment.
 */
export type ConfigValue = string | boolean | number;
/**
 * Represents a StarMade installation server.cfg file.
 *
 * Read: loads the live server.cfg first, otherwise data/config/defaultSettings/server.cfg.
 * Write: always writes to server.cfg at the starmadeDir root.
 */
export declare class ServerConfig {
    /** Current values (key → parsed value) */
    private readonly _values;
    /** Raw lines with comments — used for faithful rewriting */
    private readonly _lines;
    private readonly _limits;
    /**
     * Creates a ServerConfig instance.
     *
     * @param values - Input value for the constructor operation.
     * @param lines - Input value for the constructor operation.
     */
    private constructor();
    /**
     * Loads server.cfg from starmadeDir.
     * If missing, loads the template from data/config/defaultSettings/server.cfg.
     */
    static load(config: SMToolConfig, options?: FormatLimits): ServerConfig;
    /** Loads directly from a Buffer or string for tests and mocks. */
    static fromString(content: string, options?: FormatLimits): ServerConfig;
    /** Returns a key value typed according to the schema. */
    get(key: string): ConfigValue;
    /**
     * Returns String.
     *
     * @param key - Input value for the getString operation.
     * @returns The computed StarMade-Decoder value.
     */
    getString(key: string): string;
    /**
     * Returns Number.
     *
     * @param key - Input value for the getNumber operation.
     * @returns The computed StarMade-Decoder value.
     */
    getNumber(key: string): number;
    /**
     * Returns Boolean.
     *
     * @param key - Input value for the getBoolean operation.
     * @returns The computed StarMade-Decoder value.
     */
    getBoolean(key: string): boolean;
    /**
     * Returns Float.
     *
     * @param key - Input value for the getFloat operation.
     * @returns The computed StarMade-Decoder value.
     */
    getFloat(key: string): number;
    /** All values (key → value). */
    entries(): ReadonlyMap<string, ConfigValue>;
    /** Keys present in the file; may include unknown keys. */
    keys(): string[];
    /** Checks whether a key is known by the schema. */
    isKnown(key: string): boolean;
    /**
     * Returns a new instance with the modified value.
     * The key must be known by the schema; otherwise TypeError is thrown.
     */
    set(key: string, value: ConfigValue): ServerConfig;
    /** Updates multiple keys at once. */
    setMany(entries: Record<string, ConfigValue>): ServerConfig;
    /**
     * Writes to starmadeDir/server.cfg.
     * Preserves comments and line order from the original file.
     */
    save(config: SMToolConfig): void;
    /** String representation of the file using reconstructed lines. */
    toString(): string;
    /**
     * Parses input data for StarMade configuration loading, editing, and metadata enrichment.
     *
     * @param lines - Input value for the _parse operation.
     * @returns The computed StarMade-Decoder value.
     */
    private static _parse;
    /**
     * Handles the castValue operation used by StarMade configuration loading, editing, and metadata enrichment.
     *
     * @param key - Input value for the _castValue operation.
     * @param raw - Input value for the _castValue operation.
     * @returns The computed StarMade-Decoder value.
     */
    private static _castValue;
    /** Rejects values that would change type or inject records when reparsed. */
    private static _validateValue;
    /**
     * Handles the updateLine operation used by StarMade configuration loading, editing, and metadata enrichment.
     *
     * @param lines - Input value for the _updateLine operation.
     * @param key - Input value for the _updateLine operation.
     * @param value - Input value for the _updateLine operation.
     * @returns The computed StarMade-Decoder value.
     */
    private static _updateLine;
}
