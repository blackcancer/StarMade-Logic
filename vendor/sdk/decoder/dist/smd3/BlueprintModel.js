/** @fileoverview Bounded blueprint hierarchy and live access to each entity's stored blocks. */
import { boundedInteger, DecodeError } from '../core/DecodeError.js';
import { BlockVolume } from './BlockVolume.js';
/** One entity retains its own grid; attachment offsets alone do not represent a full rail transform. */
export class BlueprintNode {
    path;
    parentPath;
    entity;
    blocks;
    /** Captures the current path; obtain nodes again after changing the hierarchy. */
    constructor(path, parentPath, entity, blocks) {
        this.path = path;
        this.parentPath = parentPath;
        this.entity = entity;
        this.blocks = blocks;
    }
    /** JSON-safe stored blocks, retaining entity identity and the decoded offset separately. */
    toJSON() {
        return { path: this.path, parentPath: this.parentPath, name: this.entity.name,
            offset: { ...this.entity.offset }, blocks: [...this.blocks.entries()].map(block => block.toJSON()) };
    }
}
/** An instance-scoped hierarchy over existing models; edits flow through to their document writers. */
export class BlueprintModel {
    archive;
    volume;
    maximum;
    depth;
    segmentMaximum;
    config;
    /** The optional volume factory allows a document to retain original empty-region identities. */
    constructor(archive, options = {}, volume) {
        this.archive = archive;
        this.volume = volume;
        this.maximum = boundedInteger(options.maxEntities ?? 1024, 'maxEntities');
        this.depth = boundedInteger(options.maxDepth ?? 64, 'maxDepth', 256);
        this.segmentMaximum = boundedInteger(options.maxSegments ?? 512, 'maxSegments');
        this.config = options.config;
    }
    /** Builds a fresh bounded hierarchy, rejecting cycles, duplicate paths and incomplete data. */
    nodes() {
        if (this.archive.diagnostics.length)
            throw new DecodeError('E_INCOMPLETE', 'Blueprint models require a complete blueprint');
        const nodes = [], seen = new Set(), paths = new Set();
        const pending = [{ entity: this.archive.root, parent: null, depth: 0 }];
        let segments = 0;
        while (pending.length) {
            const current = pending.pop(), entity = current.entity;
            if (current.depth > this.depth || nodes.length >= this.maximum)
                throw new DecodeError('E_LIMIT', 'Blueprint hierarchy limit exceeded');
            if (!entity.name || entity.name === '.' || entity.name === '..' || /[\\/\0:]/.test(entity.name))
                throw new DecodeError('E_FORMAT', 'Invalid blueprint entity name');
            const path = current.parent === null ? entity.name : `${current.parent}/${entity.name}`;
            if (seen.has(entity) || paths.has(path))
                throw new DecodeError('E_FORMAT', 'Cyclic or duplicate blueprint entity');
            seen.add(entity);
            paths.add(path);
            const volume = this.volume ? this.volume(entity) : new BlockVolume(entity.segments, { config: this.config, maxSegments: this.segmentMaximum });
            segments += volume.segmentCount;
            if (segments > this.segmentMaximum)
                throw new DecodeError('E_LIMIT', 'Blueprint segment budget exceeded');
            nodes.push(new BlueprintNode(path, current.parent, entity, volume));
            if (nodes.length + pending.length + entity.children.length > this.maximum)
                throw new DecodeError('E_LIMIT', 'Blueprint hierarchy limit exceeded');
            for (let index = entity.children.length - 1; index >= 0; index--)
                pending.push({ entity: entity.children[index], parent: path, depth: current.depth + 1 });
        }
        return nodes;
    }
    /** Resolves by full path so repeated ATTACHED_0 names in different branches remain unambiguous. */
    find(path) { return this.nodes().find(node => node.path === path); }
    /** Current non-air block count across every attached entity. */
    get blockCount() { return this.nodes().reduce((sum, node) => sum + node.blocks.blockCount, 0); }
    /** Sparse JSON-safe hierarchy; raw rail metadata remains available on each entity. */
    toJSON() { return this.nodes().map(node => node.toJSON()); }
}
