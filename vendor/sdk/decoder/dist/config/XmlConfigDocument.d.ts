import { type FormatLimits } from '../core/FormatLimits.js';
/** Scalar configuration values; unknown strings retain their spelling in the source tree. */
export type XmlConfigValue = string | number | boolean;
/** XML with immutable edits, explicit ambiguous paths and caller-selected byte/node budgets. */
export declare class XmlConfigDocument {
    #private;
    /** Takes ownership of a private tree after checking all node counts and output bytes. */
    private constructor();
    /** Parses validated XML without changing names or lexical values in unknown extensions. */
    static fromXml(xml: string, options?: FormatLimits): XmlConfigDocument;
    /** Reads an unambiguous dot path; escape literal dots in tag names as backslash-dot. */
    get(key: string): XmlConfigValue | undefined;
    /** Detached scalar entries; repeated siblings use explicit zero-based indices such as Item[0]. */
    entries(): ReadonlyMap<string, XmlConfigValue>;
    /** Edits one scalar while preserving sibling nodes, leaf attributes and comments. */
    set(key: string, value: XmlConfigValue): XmlConfigDocument;
    /** Applies a complete custom XML overlay, preserving unknown elements and attributes. */
    merge(custom: XmlConfigDocument): XmlConfigDocument;
    /** Complete export in memory; an unchanged or reverted document retains its original bytes. */
    toXml(): string;
    /** Minimal changed subtrees, retaining their attributes; empty means no output is necessary. */
    difference(vanilla: XmlConfigDocument): string;
}
