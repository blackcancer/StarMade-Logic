/**
 * @fileoverview Block Behavior Config
 *
 * Handles StarMade configuration data with typed accessors, immutable updates, and serialization helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import type { SMToolConfig } from './SMToolConfig.js';
import { type FormatLimits } from '../core/FormatLimits.js';
/** Scalar configuration values. Unknown XML extensions remain part of the document. */
export type BehaviorValue = string | number | boolean;
/** Immutable XML configuration with memory exports and explicit custom-file writes. */
export declare class BlockBehaviorConfig {
    #private;
    /** Retains an immutable private XML document. */
    private constructor();
    /** Reads vanilla and custom XML without changing any source file. Options bound bytes and XML nodes. */
    static load(config: SMToolConfig, options?: FormatLimits): BlockBehaviorConfig;
    /** Parses XML in memory, preserving its root name, attributes, comments and unknown nodes. */
    static fromXml(xml: string, options?: FormatLimits): BlockBehaviorConfig;
    /** Reads a scalar at an unambiguous dotted XML path; literal dots are escaped as backslash-dot. */
    get(key: string): BehaviorValue | undefined;
    /** Reads a number, returning the explicit fallback only when the path is absent. */
    getNumber(key: string, def?: number): number;
    /** Reads a boolean, returning the explicit fallback only when the path is absent. */
    getBoolean(key: string, def?: boolean): boolean;
    /** Reads text, returning the explicit fallback only when the path is absent. */
    getString(key: string, def?: string): string;
    /** Detached scalar entries; repeated siblings use explicit zero-based indices such as Item[0]. */
    entries(): ReadonlyMap<string, BehaviorValue>;
    /** Returns an independently edited document; invalid values and ambiguous paths throw. */
    set(key: string, value: BehaviorValue): BlockBehaviorConfig;
    /** Exports the complete XML in memory, preserving unchanged source bytes. */
    toXml(): string;
    /** Writes only changed XML subtrees to the explicit custom path, preserving extension metadata. */
    saveCustom(config: SMToolConfig, vanilla: BlockBehaviorConfig): void;
    /** Builds the diagnostic summary; use toXml for a complete export. */
    toString(): string;
}
