/**
 * @fileoverview Ships
 *
 * Defines high-level StarMade entity classes with typed fields and immutable update helpers.
 *
 * @author InitSysRev
 * @version 1.0.0
 */
import { Tags } from '../../core/TagBuilder.js';
import { TagType } from '../../core/TagType.js';
import { TagModelFile, replaceTagField } from '../../core/TagModelFile.js';
import { DecodeError } from '../../core/DecodeError.js';
import { SegmentController, segmentControllerIndex } from './SegmentController.js';
// ── Helper: build from parsed data ─────────────────────────────
/**
 * Builds a value for high-level StarMade entity modelling.
 *
 * @param ctor - Input value for the make operation.
 * @param root - Input value for the make operation.
 * @returns The computed StarMade-Decoder value.
 */
function make(ctor, root, options = {}, source) {
    const file = source ?? new TagModelFile(root, options);
    const p = SegmentController._parse(file.root, file.options);
    const result = Reflect.construct(ctor, [
        p.mass, p.transform, p.sectorPosition, p.factionId, p.owner,
        p.spawnController, p.transformableChildren,
        p.uniqueId, p.realName, p.bounds, p.dockingState, p.controlElementMap,
        p.managerContainer, p.creatorId, p.spawner, p.lastModifier, p.seed,
        p.nonEmptySegments, p.hpState, p.textBlocks, p.scrap, p.vulnerable,
        p.minable, p.factionRights, p.currentOwner, p.lastDockerPlayer,
        p.lastEditBlocks, p.lastDamageTaken, p.tagVersion, p.rootChildren, file.options, file,
    ]);
    return Object.freeze(result);
}
/**
 * Clones while applying overrides directly on properties.
 * GameEntity overrides (factionId, owner, sector, mass) are updated
 * in transformableChildren and rootChildren before rebuilding.
 */
function cloneWith(entity, ctor, overrides) {
    const file = entity.sourceFile, root = file.root, index = segmentControllerIndex(root);
    let sc = index < 0 ? root : root.getStruct()[index];
    if (overrides.rootChildren !== undefined)
        sc = Tags.struct(sc.name, overrides.rootChildren);
    const put = (slot, tag) => { sc = replaceTagField(sc, slot, tag); };
    const strings = [['uniqueId', 0], ['realName', 5], ['spawner', 9], ['lastModifier', 10], ['currentOwner', 25], ['lastDockerPlayer', 26]];
    for (const [key, slot] of strings)
        if (overrides[key] !== undefined)
            put(slot, Tags.string(null, overrides[key]));
    const integers = [['creatorId', 8], ['nonEmptySegments', 20]];
    for (const [key, slot] of integers)
        if (overrides[key] !== undefined)
            put(slot, Tags.int(null, overrides[key]));
    const longs = [['seed', 11], ['lastEditBlocks', 37], ['lastDamageTaken', 38]];
    for (const [key, slot] of longs)
        if (overrides[key] !== undefined)
            put(slot, Tags.long(null, overrides[key]));
    for (const [key, slot] of [['scrap', 15], ['vulnerable', 16], ['minable', 17]])
        if (overrides[key] !== undefined) {
            if (typeof overrides[key] !== 'boolean')
                throw new DecodeError('E_RANGE', 'Controller flag must be boolean');
            const originalRoot = file.originalRoot, originalIndex = segmentControllerIndex(originalRoot);
            const original = (originalIndex < 0 ? originalRoot : originalRoot.getStruct()[originalIndex]).getStruct()[slot];
            put(slot, original?.type === TagType.BYTE && (original.getByte() > 0) === overrides[key] ? original : Tags.bool(null, overrides[key]));
        }
    for (const [key, slot] of [['factionRights', 18], ['tagVersion', 40]])
        if (overrides[key] !== undefined) {
            const value = overrides[key];
            if (!Number.isInteger(value) || value < -128 || value > 127)
                throw new DecodeError('E_RANGE', 'Controller byte out of range');
            put(slot, Tags.byte(null, value));
        }
    if (overrides.bounds !== undefined) {
        const value = overrides.bounds;
        put(1, Tags.vector3i(null, value.minX, value.minY, value.minZ));
        put(2, Tags.vector3i(null, value.maxX, value.maxY, value.maxZ));
    }
    if (Object.prototype.hasOwnProperty.call(overrides, 'managerContainer')) {
        // BYTE is the on-disk absent-manager representation; replacing it is an explicit edit.
        const value = overrides.managerContainer;
        sc = replaceTagField(sc, 7, value ? value.toTag() : Tags.byte(null, 0), [TagType.BYTE, TagType.STRUCT]);
    }
    const gameKeys = ['mass', 'transform', 'sectorPosition', 'factionId', 'owner', 'spawnController'];
    const game = Object.fromEntries(gameKeys.filter(key => overrides[key] !== undefined).map(key => [key, overrides[key]]));
    if (Object.keys(game).length)
        put(6, entity._buildTransformableTag(game));
    const edited = index < 0 ? sc : replaceTagField(root, index, sc), next = file.withRoot(edited);
    return make(ctor, edited, next.options, next);
}
// ── Ship ──────────────────────────────────────────────────────────────────────
/**
 * Represents the Ship model used by high-level StarMade entity modelling.
 */
export class Ship extends SegmentController {
    entityType = 'SHIP';
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root, options = {}) { return make(Ship, root, options); }
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data, options = {}) { const file = TagModelFile.fromBuffer(data, options); return make(Ship, file.root, file.options, file); }
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    _clone(overrides) { return cloneWith(this, Ship, overrides); }
}
// ── SpaceStation ──────────────────────────────────────────────────────────────
/**
 * Represents the SpaceStation model used by high-level StarMade entity modelling.
 */
export class SpaceStation extends SegmentController {
    entityType = 'SPACE_STATION';
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root, options = {}) { return make(SpaceStation, root, options); }
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data, options = {}) { const file = TagModelFile.fromBuffer(data, options); return make(SpaceStation, file.root, file.options, file); }
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    _clone(overrides) { return cloneWith(this, SpaceStation, overrides); }
}
// ── ShopSpaceStation ──────────────────────────────────────────────────────────
/**
 * Represents the ShopSpaceStation model used by high-level StarMade entity modelling.
 */
export class ShopSpaceStation extends SegmentController {
    entityType = 'SHOP';
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root, options = {}) { return make(ShopSpaceStation, root, options); }
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data, options = {}) { const file = TagModelFile.fromBuffer(data, options); return make(ShopSpaceStation, file.root, file.options, file); }
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    _clone(overrides) { return cloneWith(this, ShopSpaceStation, overrides); }
}
// ── FloatingRock ──────────────────────────────────────────────────────────────
/**
 * Represents the FloatingRock model used by high-level StarMade entity modelling.
 */
export class FloatingRock extends SegmentController {
    entityType = 'ASTEROID';
    /**
     * Creates a value from Tag.
     *
     * @param root - Input value for the fromTag operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromTag(root, options = {}) { return make(FloatingRock, root, options); }
    /**
     * Creates a value from Buffer.
     *
     * @param data - Input value for the fromBuffer operation.
     * @returns The computed StarMade-Decoder value.
     */
    static fromBuffer(data, options = {}) { const file = TagModelFile.fromBuffer(data, options); return make(FloatingRock, file.root, file.options, file); }
    /**
     * Returns a cloned copy of this value.
     *
     * @param overrides - Input value for the _clone operation.
     * @returns The computed StarMade-Decoder value.
     */
    _clone(overrides) { return cloneWith(this, FloatingRock, overrides); }
}
// ── Factory ───────────────────────────────────────────────────────────────────
/**
 * Parses SegmentControllerEntity for high-level StarMade entity modelling.
 *
 * @param root - Input value for the parseSegmentControllerEntity operation.
 * @param filename - Input value for the parseSegmentControllerEntity operation.
 * @returns The computed StarMade-Decoder value.
 */
export function parseSegmentControllerEntity(root, filename = '', options = {}) {
    const f = filename.toUpperCase();
    if (f.includes('ENTITY_SHIP'))
        return Ship.fromTag(root, options);
    if (f.includes('ENTITY_SPACESTATION'))
        return SpaceStation.fromTag(root, options);
    if (f.includes('ENTITY_SHOP'))
        return ShopSpaceStation.fromTag(root, options);
    if (f.includes('ENTITY_ASTEROID') || f.includes('ENTITY_FLOATINGROCK'))
        return FloatingRock.fromTag(root, options);
    return Ship.fromTag(root, options);
}
