/** @fileoverview Lossless block-text collections with detached maps and bounded immutable edits. */
import { Tag } from '../../core/Tag.js';
import type { TagReadOptions } from '../../core/TagParser.js';
import { type BlockPosition } from '../ElementPosition.js';
/** Text records indexed by the game's stored block-position key. */
export declare class TextBlocks {
    private readonly file;
    private readonly data;
    /** Projects validated records from immutable private storage. */
    private constructor();
    /** Empty typed collection with default codec limits. */
    static readonly EMPTY: TextBlocks;
    /** Reads all records strictly, retaining entry extensions and names. */
    static fromTag(tag: Tag, options?: TagReadOptions): TextBlocks;
    /** Detached complete collection tree. */
    toTag(): Tag;
    /** Number of represented block positions. */
    get size(): number;
    /** Exact stored-key lookup. */
    has(position: bigint): boolean;
    /** Returns the text for an existing position. */
    get(position: bigint): string | undefined;
    /** Detached map; mutating it cannot change the source collection. */
    entries(): ReadonlyMap<bigint, string>;
    /** Decodes packed integer coordinates only; performs no rendering or geometry computation. */
    positions(): Array<{
        pos: bigint;
        block: BlockPosition;
        text: string;
    }>;
    /** Adds or edits one record, retaining names and unknown per-entry extensions. */
    set(position: bigint, text: string): TextBlocks;
    /** Removes a position, preserving the source and all unrelated entries. */
    delete(position: bigint): TextBlocks;
    /** Exact JSON keys represented as decimal strings. */
    toJSON(): Array<{
        position: string;
        text: string;
    }>;
    /** Human-readable collection summary. */
    toString(): string;
}
