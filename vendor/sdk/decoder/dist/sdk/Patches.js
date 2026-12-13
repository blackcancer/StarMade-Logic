/** @fileoverview Prepared format edits with byte revisions, previews and conflict checks. */
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { boundedInteger, DecodeError } from '../core/DecodeError.js';
import { BlockConfig, BlockDefinition, reindexCatalogue } from '../config/BlockConfig.js';
import { Inventory } from '../objects/components/Inventory.js';
import { writeTo } from '../core/TagParser.js';
import { BlueprintDocument, renderBlockPatch } from '../smd3/BlueprintDocument.js';
import { BlockState } from '../smd3/BlockState.js';
import { validateBlueprintReferences } from '../smd3/BlueprintValidation.js';
import { describeBlockDefinition, validateBlockDefinitionUpdate } from '../config/BlockDefinitionFields.js';
import { readDocumentBytes } from './Documents.js';
/** Hex SHA-256 identity for compare-and-swap storage adapters. */
export function documentRevision(bytes) {
    return createHash('sha256').update(bytes).digest('hex');
}
/**
 * Replaces one existing file after checking its revision under a cooperative SDK writer lock.
 * @param filename - Destination file. The enclosing path must resolve without symbolic links.
 * @param patch - Prepared byte patch carrying the expected source revision.
 * @param maxBytes - Maximum input and output size, default 256 MiB.
 * @throws {DecodeError} For revision conflicts, unsupported paths or resource limits.
 * @throws {Error} For filesystem errors. The lock coordinates SDK writers.
 */
export function publishDocumentPatch(filename, patch, maxBytes = 256 * 1024 * 1024) {
    const maximum = boundedInteger(maxBytes, 'maxBytes');
    const target = path.resolve(filename), directory = path.dirname(target);
    if (fs.realpathSync(directory) !== directory)
        throw new DecodeError('E_IO', 'Patch directory must not use symbolic links', { path: directory });
    const lock = `${target}.lock`, temporary = path.join(lock, 'output');
    try {
        fs.mkdirSync(lock, { mode: 0o700 });
    }
    catch (error) {
        if (error.code === 'EEXIST')
            throw new DecodeError('E_CONFLICT', 'Another writer is preparing this file', { path: target });
        throw error;
    }
    try {
        const source = readDocumentBytes(target, maximum);
        const mode = fs.lstatSync(target).mode & 0o777;
        const output = patch.apply(source);
        if (output.byteLength > maximum)
            throw new DecodeError('E_LIMIT', 'Patch output byte budget exceeded', { path: target });
        if (Buffer.from(output).equals(source))
            return;
        const descriptor = fs.openSync(temporary, 'wx', mode);
        try {
            fs.fchmodSync(descriptor, mode);
            fs.writeFileSync(descriptor, output);
            fs.fsyncSync(descriptor);
        }
        finally {
            fs.closeSync(descriptor);
        }
        if (documentRevision(readDocumentBytes(target, maximum)) !== patch.expectedRevision) {
            throw new DecodeError('E_CONFLICT', 'File changed during patch publication', { path: target });
        }
        fs.renameSync(temporary, target);
    }
    finally {
        fs.rmSync(lock, { recursive: true, force: true });
    }
}
/** Cache only immutable model revisions. Raw caller-owned byte arrays always require hashing. */
const revisions = new WeakMap();
/** Computes the canonical digest once per inventory or catalogue instance. */
function revision(value, encode) {
    if (!(value instanceof Inventory || value instanceof BlockConfig))
        return documentRevision(encode(value));
    let digest = revisions.get(value);
    if (!digest) {
        digest = documentRevision(encode(value));
        revisions.set(value, digest);
    }
    return digest;
}
/** Binds a preview and the final serialization to the same source revision. */
function patch(source, output, encode, changes) {
    const expectedRevision = revision(source, encode);
    return {
        expectedRevision, changes,
        apply(current) {
            if (revision(current, encode) !== expectedRevision)
                throw new DecodeError('E_CONFLICT', 'Source revision changed after patch preparation');
            return output();
        },
    };
}
/** Validates and stages a batch of immutable slot replacements. */
export function prepareInventoryPatch(inventory, edits, maxEdits = 10000) {
    const limit = boundedInteger(maxEdits, 'maxEdits');
    const changes = new Map();
    function* ordered() {
        let operations = 0;
        for (const { slot, item } of edits) {
            if (++operations > limit)
                throw new DecodeError('E_LIMIT', 'Inventory edit budget exceeded');
            yield { slot, item };
            changes.set(slot, { slot, before: inventory.get(slot)?.toJSON() ?? null, after: null });
        }
    }
    const updated = inventory.withEdits(ordered());
    for (const change of changes.values())
        change.after = updated.get(change.slot)?.toJSON() ?? null;
    return patch(inventory, () => updated, value => writeTo(value.toTag()), [...changes.values()].filter(change => !isDeepStrictEqual(change.before, change.after)));
}
/** Stages catalogue changes through the existing immutable model and duplicate checks. */
export function prepareCataloguePatch(catalogue, edits, maxEdits = 10000) {
    const limit = boundedInteger(maxEdits, 'maxEdits');
    const changes = new Map();
    const blocks = new Map(catalogue.all.map(block => [block.id, block]));
    const describe = (block) => block ? describeBlockDefinition(block) : null;
    let operations = 0;
    for (const { id, update } of edits) {
        if (++operations > limit)
            throw new DecodeError('E_LIMIT', 'Catalogue edit budget exceeded');
        const block = blocks.get(id);
        if (update?.id !== undefined && update.id !== id)
            throw new DecodeError('E_RANGE', 'Catalogue patch requires a stable ID');
        if (update instanceof BlockDefinition) {
            blocks.set(id, update);
        }
        else if (!block)
            throw new DecodeError('E_RANGE', 'Catalogue patch requires an existing block definition');
        else if (update) {
            const validated = validateBlockDefinitionUpdate(block, update);
            if (!validated.ok) {
                const detail = validated.diagnostics[0];
                throw new DecodeError(detail.code, detail.message, detail);
            }
            blocks.set(id, validated.value);
        }
        else
            blocks.delete(id);
        if (!changes.has(id))
            changes.set(id, { id, before: describe(block), after: null });
    }
    const updated = operations ? catalogue[reindexCatalogue](blocks.values()) : catalogue;
    const preview = [...changes.values()].map(change => ({ ...change, after: describe(blocks.get(change.id)) }));
    return patch(catalogue, () => updated, value => Buffer.from(value.toXml()), preview.filter(change => !isDeepStrictEqual(change.before, change.after)));
}
/**
 * Stages a complete archive update through the sector- and ZIP-preserving writers.
 * @param source - Original .sment bytes.
 * @param edits - Entity-local block replacements, processed in iteration order.
 * @param options - Archive limits, an edit limit and an optional block catalogue.
 * @returns A byte patch with its resource, block and cross-reference previews.
 */
export function prepareBlueprintPatch(source, edits, options = {}) {
    const doc = BlueprintDocument.fromSment(source, options);
    return stageBlueprintPatch(source, doc, doc.model().nodes(), edits, options);
}
/** Renders one prepared revision from the same parsed archive used to plan changes. */
function stageBlueprintPatch(source, doc, hierarchy, edits, options) {
    const limit = boundedInteger(options.maxEdits ?? 10000, 'maxEdits');
    const nodes = new Map(hierarchy.map(node => [node.path, node]));
    const changes = new Map();
    let operations = 0;
    for (const { entityPath, position, block } of edits) {
        if (++operations > limit)
            throw new DecodeError('E_LIMIT', 'Blueprint edit budget exceeded');
        const node = nodes.get(entityPath);
        if (!node)
            throw new DecodeError('E_RANGE', 'Unknown blueprint entity', { path: entityPath });
        const key = JSON.stringify([entityPath, position.x, position.y, position.z]);
        const before = changes.get(key)?.before ?? node.blocks.get(position).toWord(), after = new BlockState(block).toWord();
        changes.set(key, { entityPath, position: { ...position }, before, after });
    }
    const effective = [...changes.values()].filter(change => change.before !== change.after);
    for (const change of effective)
        nodes.get(change.entityPath).blocks.set(change.position, BlockState.fromWord(change.after));
    const { output, resources } = doc[renderBlockPatch]();
    // Explicit migration codecs, region input limits and custom Tag factories
    // can change the interpretation of emitted bytes. Reopen for these policies.
    const written = options.segmentOptions || options.tagFactories
        ? BlueprintDocument.fromSment(output, options) : doc;
    return {
        ...patch(source, () => Buffer.from(output), value => value, effective),
        resources,
        diagnostics: validateBlueprintReferences(written, { config: options.config }),
    };
}
/**
 * Stages explicitly approved mappings for occupied blueprint cells.
 * @param source - Original .sment bytes.
 * @param approved - Resolved, unique mappings returned by block ID planning.
 * @param options - Archive limits, an edit limit and an optional destination catalogue.
 * @returns A geometry patch. Changed control references are reported in its diagnostics.
 */
export function prepareBlueprintBlockRemap(source, approved, options = {}) {
    const translation = new Map();
    const destinations = new Set();
    for (const entry of approved) {
        if (entry.status !== 'matched')
            throw new DecodeError('E_CONFLICT', 'Only resolved block mappings can be applied');
        const from = boundedInteger(entry.sourceId, 'source block ID', 8191);
        const to = boundedInteger(entry.targetId, 'target block ID', 8191);
        if (!from || !to || translation.has(from) || destinations.has(to)) {
            throw new DecodeError('E_CONFLICT', 'Block remap requires unique non-air source and destination IDs');
        }
        translation.set(from, to);
        destinations.add(to);
    }
    const doc = BlueprintDocument.fromSment(source, options);
    const hierarchy = doc.model().nodes();
    function* edits() {
        for (const node of hierarchy)
            for (const placed of node.blocks.entries()) {
                const target = translation.get(placed.state.type);
                if (target !== undefined && target !== placed.state.type) {
                    yield { entityPath: node.path, position: placed.position, block: placed.state.with({ type: target }) };
                }
            }
    }
    return stageBlueprintPatch(source, doc, hierarchy, edits(), options);
}
