/** @fileoverview Lossless, transactional geometry updates for a retained complete scene. */
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { DecodeError } from '../core/DecodeError.js';
import { BLOCK_COUNT } from './Smd3Parser.js';
/**
 * Classifies one cell from its complete old and new packed words.
 * Changes to reserved bits on air cells still count as modifications.
 */
export function classifyBlockChange(before, after) {
    if (before === after)
        return 'unchanged';
    if (!(before & 8191) && after & 8191)
        return 'added';
    if (before & 8191 && !(after & 8191))
        return 'removed';
    return 'modified';
}
/** Stable per-source address independent of scheduling and decode order. */
export function geometryKey(segment) {
    return JSON.stringify([segment.entityPath, segment.regionPath, segment.slot]);
}
/** Consumes one complete stream, retaining its grids without copying. */
export async function captureGeometry(scope, stream) {
    const entities = new Map();
    const segments = new Map();
    for await (const event of stream) {
        if (event.kind === 'end') {
            if (event.status !== 'complete' || segments.size !== event.segments || entities.size !== event.entities)
                break;
            return { id: randomUUID(), scope, entities, segments };
        }
        if (event.kind === 'entity')
            entities.set(event.path, event);
        else
            segments.set(geometryKey(event), event);
    }
    throw new DecodeError('E_INCOMPLETE', 'A revision requires a complete geometry stream');
}
/** Produces an update for a receiver advertising its current revision token. */
export function diffGeometry(base, next, receiverId = base?.id) {
    if (!base || base.scope !== next.scope || receiverId !== base.id)
        return { kind: 'full', revision: next };
    const delta = {
        kind: 'delta',
        base: base.id,
        id: next.id,
        scope: next.scope,
        entities: [],
        removedEntities: [],
        removedSegments: [],
        replacements: [],
        patches: [],
    };
    for (const key of base.entities.keys())
        if (!next.entities.has(key))
            delta.removedEntities.push(key);
    for (const key of base.segments.keys())
        if (!next.segments.has(key))
            delta.removedSegments.push(key);
    for (const [key, entity] of next.entities) {
        if (!isDeepStrictEqual(base.entities.get(key), entity))
            delta.entities.push(entity);
    }
    for (const [key, value] of next.segments) {
        const previous = base.segments.get(key);
        if (!previous) {
            delta.replacements.push(value);
            continue;
        }
        const { words, ...header } = value;
        const { words: old, ...prior } = previous;
        if (words.length !== BLOCK_COUNT || old.length !== BLOCK_COUNT)
            throw new DecodeError('E_FORMAT', 'Invalid or detached grid');
        const changed = [];
        if (!Buffer.from(old.buffer, old.byteOffset, old.byteLength).equals(Buffer.from(words.buffer, words.byteOffset, words.byteLength))) {
            for (let i = 0; i < BLOCK_COUNT; i++) {
                if (words[i] !== old[i])
                    changed.push(i, words[i]);
                if (changed.length === BLOCK_COUNT)
                    break;
            }
        }
        if (changed.length === BLOCK_COUNT)
            delta.replacements.push(value);
        else if (changed.length || !isDeepStrictEqual(header, prior))
            delta.patches.push({ header, pairs: Uint32Array.from(changed) });
    }
    return delta;
}
/** Applies a trusted SDK message without mutating the base. Null requests a full resync. */
export function applyGeometry(base, update) {
    if (update.kind === 'full')
        return update.revision;
    if (!base || base.id !== update.base || base.scope !== update.scope)
        return null;
    const entities = new Map(base.entities);
    const segments = new Map(base.segments);
    for (const key of update.removedEntities)
        entities.delete(key);
    for (const key of update.removedSegments)
        segments.delete(key);
    for (const entity of update.entities)
        entities.set(entity.path, entity);
    for (const value of update.replacements)
        segments.set(geometryKey(value), value);
    for (const { header, pairs } of update.patches) {
        const key = geometryKey(header);
        const previous = base.segments.get(key);
        if (previous?.words.length !== BLOCK_COUNT || pairs.length % 2)
            return null;
        const words = previous.words.slice();
        for (let i = 0; i < pairs.length; i += 2) {
            if (pairs[i] >= BLOCK_COUNT)
                return null;
            words[pairs[i]] = pairs[i + 1];
        }
        segments.set(key, { ...header, words });
    }
    return { id: update.id, scope: update.scope, entities, segments };
}
