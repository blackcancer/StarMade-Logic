import { Tag } from './Tag.js';
import { type TagReadOptions } from './TagParser.js';
/** Zero-based wire indices preserve anonymous and duplicate siblings. STRUCT FINISH is hidden. */
export type TagPath = readonly number[];
/** A Tag and its unambiguous address in an ordered traversal. */
export interface TagPathEntry {
    readonly path: TagPath;
    readonly tag: Tag;
}
/** Yields the root followed by every descendant in stored order, with bounded traversal. */
export declare function walkTags(root: Tag, options?: Pick<TagReadOptions, 'maxDepth' | 'maxNodes'>): Generator<TagPathEntry>;
/** Resolves a wire position; missing positions are distinct from a NOTHING Tag. */
export declare function tagAt(root: Tag, path: TagPath): Tag | undefined;
/** Replaces an existing value in a detached tree with aggregate binary validation. */
export declare function replaceTagAt(root: Tag, path: TagPath, replacement: Tag, options?: TagReadOptions): Tag;
