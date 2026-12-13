import { type FormatLimits } from '../core/FormatLimits.js';
import { type PersistentObjectEntry, type PersistentObjectFile } from './PersistentObjects.js';
/** Additional aggregate JSON resource budgets. */
export interface PersistentObjectLimits extends FormatLimits {
    maxNodes?: number;
    maxDepth?: number;
}
/** Immutable class-grouped JSON data; no application classes are instantiated. */
export declare class PersistentObjectDocument implements PersistentObjectFile {
    private readonly data;
    private readonly limits;
    /** Validates and snapshots all JSON members with one aggregate resource budget. */
    constructor(entries?: readonly PersistentObjectEntry[], options?: PersistentObjectLimits);
    /** Parses bounded strict UTF-8 and validates every decoded JSON value. */
    static fromBuffer(input: string | Uint8Array, options?: PersistentObjectLimits): PersistentObjectDocument;
    /** Detached entries retain repeated class blocks and their original ordering. */
    get entries(): PersistentObjectEntry[];
    /** All matching JSON objects, including repeated class blocks, without shared mutable references. */
    objectsFor(className: string): unknown[];
    /** Replaces one class's complete collection at its first occurrence, retaining unrelated class order. */
    withClass(className: string, objects: readonly unknown[]): PersistentObjectDocument;
    /** Removes all blocks of one class without affecting the original document. */
    withoutClass(className: string): PersistentObjectDocument;
    /** Writes validated JSON, preserving exact source bytes for unchanged or reverted data. */
    toBuffer(): Buffer;
    /** Detached plain JSON projection. */
    toJSON(): PersistentObjectFile;
}
