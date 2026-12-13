import { starMadeDisplayTextsFromManager } from '../starmade/displayText.js';
import { Matrix4 } from 'three';
import { resolveStarMadeRailPose } from '../starmade/docking.js';
import { blocksFromSegments, InspectionDocument } from './model.js';
const tuple = (p) => [p.x, p.y, p.z];
const connector = (p) => p ? [p.x - 16, p.y - 16, p.z - 16] : null;
const basename = (name) => name.replaceAll('\\', '/').split('/').pop();
/** Keep every attachment, including empty intermediate parents. Paths are scoped to this import snapshot. */
export function inspectionBlueprintEntities(root, rootId) {
    const nodes = [];
    const seen = new Set();
    const visit = (entity, id, parent, owner) => {
        if (seen.has(entity))
            throw new Error('Repeated or cyclic blueprint entity');
        seen.add(entity);
        const local = tuple(entity.offset ?? { x: 0, y: 0, z: 0 });
        const offset = entity.worldOffset ? tuple(entity.worldOffset) : local.map((v, i) => v + (parent?.offset[i] ?? 0));
        const transform = owner?.meta?.childTransforms.find(t => basename(t.name) === entity.name);
        const request = owner?.meta?.railChildren.find(t => basename(t.name) === entity.name)?.request ?? null;
        const node = {
            id, parentId: parent?.id, name: parent ? entity.name : 'root', label: entity.name, offset, localOffset: local,
            headerVersion: entity.segments[0]?.headerVersion ?? 0,
            usedSlots: entity.segments.reduce((total, file) => total + file.usedSlots, 0),
            segments: entity.segments.flatMap(file => file.segments.map(s => ({ x: s.x, y: s.y, z: s.z, blockCount: s.blockCount, version: s.version, lastChanged: s.lastChanged?.toString(), blocks: s.blocks }))),
            controllers: entity.logic?.controllers ?? [],
            displayTexts: starMadeDisplayTextsFromManager(entity.meta?.manager),
            docking: parent ? { mode: transform?.mode ?? 'unknown', parentConnector: connector(request?.rail?.position), childConnector: connector(request?.docked?.position), rawRailRequest: request } : null
        };
        nodes.push(node);
        entity.children.forEach((child, index) => visit(child, `${id}/${index}`, node, entity));
    };
    visit(root, rootId);
    return nodes;
}
/** Select an entity together with arbitrarily deep sub-dockings. */
export function inspectionSubtree(document, entityId) {
    if (!document.entity(entityId))
        throw new Error('Unknown entity');
    const result = new Set([entityId]);
    const pending = [entityId];
    while (pending.length) {
        const parent = pending.pop();
        for (const entity of document.entities)
            if (entity.parentId === parent) {
                result.add(entity.id);
                pending.push(entity.id);
            }
    }
    return result;
}
export function inspectEntityHierarchy(document) {
    return document.entities.map(entity => {
        let depth = 0;
        let parent = document.entity(entity.parentId);
        while (parent) {
            depth++;
            parent = document.entity(parent.parentId);
        }
        const subtree = inspectionSubtree(document, entity.id);
        return { id: entity.id, parentId: entity.parentId, depth, blockCount: entity.blocks.length,
            subtreeBlockCount: document.query(b => subtree.has(b.ref.entityId)).length,
            children: document.entities.filter(child => child.parentId === entity.id).map(child => child.id) };
    });
}
/** Build an inspection snapshot using saved rail poses. Unsupported/missing poses are explicit diagnostics. */
export function inspectionDocumentFromBlueprint(nodes, definitions, documentId) {
    const diagnostics = [];
    const entities = nodes.map(node => {
        let transform = new Matrix4().makeTranslation(...node.localOffset);
        if (node.parentId) {
            const request = node.docking?.rawRailRequest;
            try {
                if (!request?.rail || !request.docked || !request.railTransform || !request.dockedTransform ||
                    request.rail.type === undefined || request.rail.orientation === undefined || request.docked.type === undefined || request.docked.orientation === undefined)
                    throw new Error('Incomplete saved rail pose');
                const rail = definitions.get(request.rail.type), docked = definitions.get(request.docked.type);
                if (!rail || !docked)
                    throw new Error('Unknown connector definition');
                transform = resolveStarMadeRailPose({ rail: { ...request.rail, type: request.rail.type, orientation: request.rail.orientation }, docked: { ...request.docked, type: request.docked.type, orientation: request.docked.orientation }, railTransform: request.railTransform, dockedTransform: request.dockedTransform }, rail.blockStyle, docked.blockStyle);
            }
            catch (error) {
                diagnostics.push({ entityId: node.id, code: 'attachment-offset-fallback', message: String(error) });
            }
        }
        return { id: node.id, parentId: node.parentId, transform: transform.toArray(), blocks: blocksFromSegments(node.segments) };
    });
    return { document: new InspectionDocument(documentId, 0, entities), diagnostics };
}
//# sourceMappingURL=blueprint.js.map