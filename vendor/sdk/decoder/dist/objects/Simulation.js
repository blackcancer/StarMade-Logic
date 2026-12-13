import { Tags } from '../core/TagBuilder.js';
import { TagType } from '../core/TagType.js';
import { readTagDocument, writeTo } from '../core/TagParser.js';
import { copyTagModel, inheritTagModel, rememberTagModel, renderTagModel, tagModelOptions } from '../core/TagModel.js';
import { DecodeError } from '../core/DecodeError.js';
/** Private file envelopes are shared only between immutable snapshots. */
const documents = new WeakMap();
/** Positional children without the mandatory terminator. */
function children(tag) { return tag.getStruct().filter(value => value.type !== TagType.FINISH); }
/** Rejects required fields with an absent or incorrect wire type. */
function required(parts, types) {
    if (types.some((type, index) => parts[index]?.type !== type))
        throw new DecodeError('E_FORMAT', 'Invalid simulation field types');
}
/** Validates a known version or ordinal before interpreting version-specific fields. */
function supported(value, allowed, label) {
    if (!allowed.includes(value))
        throw new DecodeError('E_UNSUPPORTED', `Unsupported simulation ${label}: ${value}`);
}
/** Carries private source fields and the file envelope into a validated immutable edit. */
function inherited(previous, next) {
    inheritTagModel(previous, next);
    const document = documents.get(previous);
    if (document)
        documents.set(next, document);
    return next;
}
/** Serializes a complete document while retaining compression, version and trailing data. */
function encoded(model, root, options) {
    const document = documents.get(model);
    return document ? document.toBuffer(root) : writeTo(root, options);
}
/** Checks subtype-specific metadata without discarding its extension fields. */
function metadataFor(type, tag) {
    if (tag.type === TagType.FINISH)
        throw new DecodeError('E_FORMAT', 'Simulation metadata must occupy slot 6');
    if (type === 0 && tag.type !== TagType.VECTOR3i)
        throw new DecodeError('E_FORMAT', 'Target-sector metadata requires VECTOR3i');
    if (type === 2) {
        if (tag.type !== TagType.STRUCT)
            throw new DecodeError('E_FORMAT', 'Attack metadata requires STRUCT');
        required(children(tag), [TagType.VECTOR3i, TagType.STRING]);
    }
}
/** One supported group, including the mandatory start sector and complete metadata payload. */
export class SimulationGroup {
    version;
    type;
    startTime;
    programId;
    memberValues;
    sector;
    meta;
    options;
    /** Creates a validated group; BYTE zero is the real default metadata only for a ravaging group. */
    constructor(version, type, members, startTime, startSector, programId, metadata = Tags.byte(null, 0), options = {}) {
        this.version = version;
        this.type = type;
        this.startTime = startTime;
        this.programId = programId;
        this.options = tagModelOptions(options);
        supported(version, [0, 1], 'group version');
        supported(type, [0, 1, 2], 'group type');
        if (!startSector)
            throw new DecodeError('E_FORMAT', 'Simulation startSector is required');
        if (programId >= 0)
            supported(programId, [0, 1], 'program');
        this.memberValues = [...members];
        this.sector = { x: startSector.x, y: startSector.y, z: startSector.z };
        metadataFor(type, metadata);
        this.meta = copyTagModel(metadata, this.options);
        writeTo(this.toTag(), this.options);
        Object.freeze(this);
    }
    /** Detached member identifiers cannot mutate an existing model. */
    get members() { return [...this.memberValues]; }
    /** Detached coordinates cannot mutate an existing model. */
    get startSector() { return { ...this.sector }; }
    /** Detached metadata includes subtype-specific extensions. */
    get metadata() { return copyTagModel(this.meta, this.options); }
    /** Returns a validated edit without sharing mutable caller-owned arrays, vectors or Tags. */
    with(changes) {
        const fields = { version: this.version, type: this.type, members: this.members, startTime: this.startTime,
            startSector: this.startSector, programId: this.programId, metadata: this.metadata, ...changes };
        return inherited(this, new SimulationGroup(fields.version, fields.type, fields.members, fields.startTime, fields.startSector, fields.programId, fields.metadata, this.options));
    }
    /** Reads required current/legacy fields strictly and retains every unmodelled trailing field. */
    static fromTag(tag, options = {}) {
        const original = copyTagModel(tag, options), parts = children(original);
        required(parts, [TagType.BYTE, TagType.INT, TagType.STRUCT, TagType.LONG, TagType.VECTOR3i, TagType.INT]);
        if (!parts[6])
            throw new DecodeError('E_INCOMPLETE', 'Simulation metadata is missing');
        const members = children(parts[2]);
        if (members.some(member => member.type !== TagType.STRING))
            throw new DecodeError('E_FORMAT', 'Simulation members require STRING records');
        const result = new SimulationGroup(parts[0].getByte(), parts[1].getInt(), members.map(member => member.getString()), parts[3].getLong(), parts[4].getVector3i(), parts[5].getInt(), parts[6], options);
        rememberTagModel(result, original, result.fields(original), options);
        return result;
    }
    /** Renders only edited fields, retaining root/member names and all unknown slots. */
    toTag() {
        const initial = Tags.struct(null, []), source = renderTagModel(this, new Map(), initial, this.options);
        const result = renderTagModel(this, this.fields(source), initial, this.options);
        writeTo(result, this.options);
        return result;
    }
    /** Stable diagnostic representation uses the group's actual persisted fields. */
    toString() { return `SimulationGroup(type=${this.type}, members=${this.memberValues.length}, sector=${JSON.stringify(this.sector)})`; }
    /** Known fields retain original member names by position when replacing a collection. */
    fields(root) {
        const previous = children(root)[2], members = previous ? children(previous) : [];
        return new Map([[0, Tags.byte(null, this.version)], [1, Tags.int(null, this.type)],
            [2, Tags.struct(null, this.memberValues.map((member, index) => Tags.string(members[index]?.name ?? null, member)))],
            [3, Tags.long(null, this.startTime)], [4, Tags.vector3i(null, this.sector.x, this.sector.y, this.sector.z)],
            [5, Tags.int(null, this.programId)], [6, copyTagModel(this.meta, this.options)]]);
    }
}
/** Only the NPC manager version is modeled; other source fields remain opaque. */
export class NPCFactionManager {
    version;
    options;
    /** Creates the supported version-zero manager. */
    constructor(version, options = {}) {
        this.version = version;
        this.options = tagModelOptions(options);
        supported(version, [0], 'NPC manager version');
        writeTo(this.toTag(), this.options);
        Object.freeze(this);
    }
    /** Returns a validated immutable edit, retaining the original source/envelope. */
    with(changes) {
        return inherited(this, new NPCFactionManager({ version: this.version, ...changes }.version, this.options));
    }
    /** Reads the mandatory version byte and preserves extensions. */
    static fromTag(root, options = {}) {
        const original = copyTagModel(root, options), parts = children(original);
        required(parts, [TagType.BYTE]);
        const result = new NPCFactionManager(parts[0].getByte(), options);
        rememberTagModel(result, original, new Map([[0, Tags.byte(null, result.version)]]), options);
        return result;
    }
    /** Reads with caller limits and snapshots the original binary envelope. */
    static fromBuffer(data, options = {}) {
        const document = readTagDocument(data, options), result = NPCFactionManager.fromTag(document.root, tagModelOptions(options));
        documents.set(result, document);
        return result;
    }
    /** Returns a detached tree with source extensions intact. */
    toTag() {
        const result = renderTagModel(this, new Map([[0, Tags.byte(null, this.version)]]), Tags.struct(null, []), this.options);
        writeTo(result, this.options);
        return result;
    }
    /** Returns detached bytes, preserving an unchanged original file exactly. */
    toBuffer() { return encoded(this, this.toTag(), this.options); }
    /** Human-readable supported manager version. */
    toString() { return `NPCFactionManager(v${this.version})`; }
}
/** Immutable group collection and group-ID generator, with lossless source retention. */
export class SimulationState {
    version;
    uniqueGroups;
    values;
    options;
    /** Validates and snapshots groups under the same caller-selected traversal/output budgets. */
    constructor(version, groups, uniqueGroups, options = {}) {
        this.version = version;
        this.uniqueGroups = uniqueGroups;
        this.options = tagModelOptions(options);
        supported(version, [0], 'state version');
        this.values = groups.map(group => SimulationGroup.fromTag(group.toTag(), this.options));
        writeTo(this.toTag(), this.options);
        Object.freeze(this);
    }
    /** Detached array of immutable group snapshots. */
    get groups() { return [...this.values]; }
    /** @deprecated Misnamed legacy alias for uniqueGroups; this is not an update time. */
    get lastUpdate() { return this.uniqueGroups; }
    /** Returns a validated state edit preserving original fields and the binary envelope. */
    with(changes) {
        const fields = { version: this.version, groups: this.values, uniqueGroups: this.uniqueGroups, ...changes };
        return inherited(this, new SimulationState(fields.version, fields.groups, fields.uniqueGroups, this.options));
    }
    /** Adds a detached group without inventing group-ID allocation or gameplay behavior. */
    addGroup(group) { return this.with({ groups: [...this.values, group] }); }
    /** Removes an existing group; invalid positions fail explicitly. */
    removeGroup(index) {
        if (!Number.isInteger(index) || index < 0 || index >= this.values.length)
            throw new DecodeError('E_RANGE', 'Simulation group index is out of range');
        return this.with({ groups: this.values.filter((_, position) => position !== index) });
    }
    /** Explicitly updates the group-ID generator without treating it as a timestamp. */
    withUniqueGroups(value) { return this.with({ uniqueGroups: value }); }
    /** @deprecated Use withUniqueGroups; the supplied value is a group-ID counter. */
    withLastUpdate(value) { return this.withUniqueGroups(value); }
    /** Reads required fields strictly; the legacy absent counter defaults to zero as in the Java reader. */
    static fromTag(root, options = {}) {
        const original = copyTagModel(root, options), parts = children(original);
        required(parts, [TagType.BYTE, TagType.STRUCT]);
        if (parts[2] && parts[2].type !== TagType.LONG)
            throw new DecodeError('E_FORMAT', 'Simulation uniqueGroups requires LONG');
        const groups = children(parts[1]).map(group => SimulationGroup.fromTag(group, options));
        const result = new SimulationState(parts[0].getByte(), groups, parts[2] ? parts[2].getLong() : 0n, options);
        rememberTagModel(result, original, result.fields(), options);
        return result;
    }
    /** Reads with caller limits and snapshots the original binary envelope. */
    static fromBuffer(data, options = {}) {
        const document = readTagDocument(data, options), result = SimulationState.fromTag(document.root, tagModelOptions(options));
        documents.set(result, document);
        return result;
    }
    /** Returns a detached source-preserving tree, validating all output limits. */
    toTag() {
        const result = renderTagModel(this, this.fields(), Tags.struct('SimulationState', []), this.options);
        writeTo(result, this.options);
        return result;
    }
    /** Returns detached bytes with exact no-op and reverted output. */
    toBuffer() { return encoded(this, this.toTag(), this.options); }
    /** Diagnostic output names the counter according to its actual meaning. */
    toString() { return `SimulationState(v${this.version}, ${this.values.length} groups, uniqueGroups=${this.uniqueGroups})`; }
    /** Projects only modeled fields; source-only slots and names remain retained. */
    fields() {
        return new Map([[0, Tags.byte(null, this.version)], [1, Tags.struct(null, this.values.map(group => group.toTag()))],
            [2, Tags.long(null, this.uniqueGroups)]]);
    }
}
