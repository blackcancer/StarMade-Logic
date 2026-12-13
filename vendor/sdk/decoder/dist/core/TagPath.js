/** @fileoverview Ordered Tag inspection and validated edits by structural wire position. */
import { DecodeError, boundedInteger } from './DecodeError.js';
import { Tag } from './Tag.js';
import { TagType } from './TagType.js';
import { readFrom, writeTo } from './TagParser.js';
import { tagModelOptions } from './TagModel.js';
import { createTagFactories } from '../serializable/Factories.js';
/** Returns ordered children without exposing the STRUCT terminator as an editable field. */
function children(tag) {
    if (tag.type === TagType.STRUCT)
        return tag.getStruct().slice(0, -1);
    if (tag.type === TagType.LIST)
        return tag.getList();
    return [];
}
/** Yields the root followed by every descendant in stored order, with bounded traversal. */
export function* walkTags(root, options = {}) {
    const depth = boundedInteger(options.maxDepth ?? 64, 'maxDepth', 256);
    const maximum = boundedInteger(options.maxNodes ?? 1_000_000, 'maxNodes');
    let nodes = 0;
    function* walk(tag, path) {
        if (++nodes > maximum || path.length > depth)
            throw new DecodeError('E_LIMIT', 'Tag path traversal budget exceeded');
        yield { path: [...path], tag };
        for (const [index, child] of children(tag).entries())
            yield* walk(child, [...path, index]);
    }
    yield* walk(root, []);
}
/** Resolves a wire position; missing positions are distinct from a NOTHING Tag. */
export function tagAt(root, path) {
    let tag = root;
    for (const index of path) {
        boundedInteger(index, 'Tag path index');
        tag = children(tag)[index];
        if (!tag)
            return undefined;
    }
    return tag;
}
/** Replaces an existing value in a detached tree with aggregate binary validation. */
export function replaceTagAt(root, path, replacement, options = {}) {
    const local = { ...tagModelOptions(options), factories: createTagFactories(options.factories) };
    const detached = readFrom(writeTo(root, local), local);
    const target = tagAt(detached, path);
    if (!target)
        throw new DecodeError('E_RANGE', 'Tag path does not exist', { field: path.join('.') });
    if (replacement.type !== target.type)
        throw new DecodeError('E_FORMAT', 'Replacement must retain the stored Tag type', { field: path.join('.') });
    const value = new Tag(replacement.type, target.name, replacement.value, replacement.listType ?? undefined);
    if (path.length === 0)
        return readFrom(writeTo(value, local), local);
    const parent = tagAt(detached, path.slice(0, -1));
    parent.value[path[path.length - 1]] = value;
    return readFrom(writeTo(detached, local), local);
}
