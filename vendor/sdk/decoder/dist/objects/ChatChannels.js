import { Tags } from '../core/TagBuilder.js';
import { TagType } from '../core/TagType.js';
import { readFrom, readTagDocument, writeTo } from '../core/TagParser.js';
import { DecodeError } from '../core/DecodeError.js';
/** Private snapshots cannot be changed through model fields or returned Tags. */
const sources = new WeakMap();
/** Complete file envelopes are retained across manager updates. */
const documents = new WeakMap();
/** Internal copies reuse per-tree limits without consuming an external file budget again. */
function localOptions(options) {
    const { maxInputBytes, sharedInflationBudget, sharedNodeBudget, allowTrailingBytes, ...limits } = options;
    return { ...limits };
}
/** Reads the private canonical snapshot, whose byte count was already validated on creation. */
function restore(bytes, options) {
    return readFrom(bytes, { ...options, maxInputBytes: bytes.length });
}
/** Requires a complete STRUCT instead of inventing an empty record. */
function children(tag) {
    if (tag.type !== TagType.STRUCT)
        throw new DecodeError('E_FORMAT', 'Chat channels require a STRUCT');
    return tag.getStruct().filter(child => child.type !== TagType.FINISH);
}
/** Records the original schema, names and extensions independently from caller-owned data. */
function remember(model, tag, fields, options) {
    sources.set(model, { bytes: writeTo(tag, options), fields: fields.map(field => writeTo(field, options)) });
}
/** Shares immutable private bytes between an original model and its validated replacement. */
function inherit(source, target) {
    const saved = sources.get(source);
    if (saved)
        sources.set(target, saved);
    return target;
}
/** Retains the names of surviving list members, including duplicate strings in historical files. */
function namedStrings(previous, values) {
    const byValue = new Map();
    for (const tag of children(previous)) {
        const key = tag.getString(), existing = byValue.get(key);
        if (existing)
            existing.tags.push(tag);
        else
            byValue.set(key, { tags: [tag], next: 0 });
    }
    return Tags.struct(previous.name, children(values).map(tag => {
        const saved = byValue.get(tag.getString());
        return saved ? saved.tags[saved.next++] ?? tag : tag;
    }));
}
/** Patches only changed known fields; untouched fields retain their original bytes and names. */
function render(model, fields, initial, options, stringLists) {
    const saved = sources.get(model);
    if (!saved)
        return initial;
    const root = restore(saved.bytes, options), data = children(root);
    fields.forEach((field, index) => {
        if (saved.fields[index].equals(writeTo(field, options)))
            return;
        data[index] = stringLists.includes(index) ? namedStrings(data[index], field) : Tags.rename(field, data[index].name);
    });
    return Tags.struct(root.name, data);
}
/** Validates and detaches a complete string list before a constructor exposes it. */
function strings(values) {
    if (!Array.isArray(values) || values.some(value => typeof value !== 'string'))
        throw new DecodeError('E_FORMAT', 'Expected a complete chat string list');
    return Object.freeze([...values]);
}
/** Reads every list member; a non-string cannot be silently removed from a moderation list. */
function readStrings(tag) {
    return children(tag).map(value => {
        if (value.type !== TagType.STRING)
            throw new DecodeError('E_FORMAT', 'Chat moderation lists require STRING entries');
        return value.getString();
    });
}
/** An immutable saved server channel; historical versions remain unchanged during edits. */
export class ChatChannel {
    uid;
    password;
    isPermanent;
    isPublic;
    version;
    mods;
    bans;
    mutes;
    options;
    /** Creates a channel in an explicit server schema; versions 0/1 cannot encode mutes or private visibility. */
    constructor(uid, password, isPermanent, isPublic, moderators, banned, muted, version = 2, options = {}) {
        this.uid = uid;
        this.password = password;
        this.isPermanent = isPermanent;
        this.isPublic = isPublic;
        this.version = version;
        if (![0, 1, 2].includes(version))
            throw new DecodeError('E_UNSUPPORTED', 'Unsupported server chat channel version');
        if (typeof uid !== 'string' || typeof password !== 'string' || typeof isPermanent !== 'boolean' || typeof isPublic !== 'boolean') {
            throw new DecodeError('E_FORMAT', 'Invalid chat channel identity, password or flags');
        }
        this.mods = strings(moderators);
        this.bans = strings(banned);
        this.mutes = strings(muted);
        if (version < 2 && (this.mutes.length !== 0 || !isPublic))
            throw new DecodeError('E_UNSUPPORTED', 'Historical server channels cannot encode mutes or private visibility');
        this.options = Object.freeze(localOptions(options));
        this.toTag();
        Object.freeze(this);
    }
    /** Detached moderator names, preserving the stored spelling and order. */
    get moderators() { return [...this.mods]; }
    /** Detached banned player names. */
    get banned() { return [...this.bans]; }
    /** Detached muted player names; absent in historical versions. */
    get muted() { return [...this.mutes]; }
    /** Returns a validated immutable edit while retaining the saved version and unmodelled fields. */
    with(changes) {
        const fields = { uid: this.uid, password: this.password, isPermanent: this.isPermanent, isPublic: this.isPublic,
            moderators: this.mods, banned: this.bans, muted: this.mutes, ...changes };
        const result = inherit(this, new ChatChannel(fields.uid, fields.password, fields.isPermanent, fields.isPublic, fields.moderators, fields.banned, fields.muted, this.version, this.options));
        result.toTag();
        return result;
    }
    /** Parses required slots for server versions 0/1/2 and snapshots every additional field. */
    static fromTag(tag, options = {}) {
        const limits = localOptions(options), root = restore(writeTo(tag, limits), limits), data = children(root);
        if (data[0]?.type !== TagType.BYTE)
            throw new DecodeError('E_FORMAT', 'Missing chat channel version');
        const version = data[0].getByte();
        if (![0, 1, 2].includes(version))
            throw new DecodeError('E_UNSUPPORTED', 'Unsupported server chat channel version');
        const types = [TagType.BYTE, TagType.STRING, TagType.STRUCT, TagType.STRUCT,
            ...(version < 2 ? [TagType.STRING, TagType.BYTE] : [TagType.STRUCT, TagType.STRING, TagType.BYTE, TagType.BYTE])];
        if (types.some((type, index) => data[index]?.type !== type))
            throw new DecodeError('E_FORMAT', 'Missing or invalid server chat channel fields');
        const result = new ChatChannel(data[1].getString(), data[version < 2 ? 4 : 5].getString(), data[version < 2 ? 5 : 6].getByte() > 0, version < 2 || data[7].getByte() > 0, readStrings(data[2]), readStrings(data[3]), version < 2 ? [] : readStrings(data[4]), version, limits);
        remember(result, root, result.fields(), limits);
        return result;
    }
    /** Rebuilds changed known fields and returns a detached, budget-checked Tag tree. */
    toTag() {
        const fields = this.fields();
        const result = render(this, fields, Tags.struct(null, fields), this.options, this.version < 2 ? [2, 3] : [2, 3, 4]);
        writeTo(result, this.options);
        return result;
    }
    /** Describes channel visibility and moderator count without exposing its password. */
    toString() { return `ChatChannel(uid="${this.uid}", version=${this.version}, permanent=${this.isPermanent}, public=${this.isPublic}, mods=${this.mods.length})`; }
    /** Current values mapped to the actual historical field positions. */
    fields() {
        const list = (values) => Tags.struct(null, values.map(value => Tags.string(null, value)));
        return [Tags.byte(null, this.version), Tags.string(null, this.uid), list(this.mods), list(this.bans),
            ...(this.version < 2 ? [] : [list(this.mutes)]), Tags.string(null, this.password), Tags.bool(null, this.isPermanent),
            ...(this.version < 2 ? [] : [Tags.bool(null, this.isPublic)])];
    }
}
/** Complete immutable router archive with positional channel records and lossless file edits. */
export class ChatChannelManager {
    version;
    records;
    options;
    /** Creates a version-zero router and snapshots its unique channel collection within the Tag limits. */
    constructor(version, channels, options = {}) {
        this.version = version;
        if (version !== 0)
            throw new DecodeError('E_UNSUPPORTED', 'Unsupported chat router version');
        if (!Array.isArray(channels))
            throw new DecodeError('E_FORMAT', 'Expected chat channel collection');
        const ids = new Set();
        for (const channel of channels) {
            if (!(channel instanceof ChatChannel) || ids.has(channel.uid))
                throw new DecodeError('E_FORMAT', 'Invalid or duplicate chat channel UID');
            ids.add(channel.uid);
        }
        this.records = Object.freeze([...channels]);
        this.options = Object.freeze(localOptions(options));
        this.toTag();
        Object.freeze(this);
    }
    /** Detached list of immutable channels. */
    get channels() { return [...this.records]; }
    /** Looks up the exact stored channel identifier. */
    find(uid) { return this.records.find(channel => channel.uid === uid); }
    /** Detached permanent-channel selection. */
    get permanentChannels() { return this.records.filter(channel => channel.isPermanent); }
    /** Detached public-channel selection. */
    get publicChannels() { return this.records.filter(channel => channel.isPublic); }
    /** Adds a distinct channel while retaining every existing record and the original file envelope. */
    addChannel(channel) { return this.updated([...this.records, channel]); }
    /** Removes the exact channel UID, retaining all unrelated fields and records. */
    removeChannel(uid) { return this.updated(this.records.filter(channel => channel.uid !== uid)); }
    /** Edits one existing record; its original schema and extensions survive a newly constructed replacement. */
    updateChannel(uid, updated) {
        if (!(updated instanceof ChatChannel))
            throw new DecodeError('E_FORMAT', 'Expected a chat channel replacement');
        if (!this.find(uid))
            throw new DecodeError('E_RANGE', 'Chat channel UID does not exist');
        return this.updated(this.records.map(previous => previous.uid === uid ? previous.with({ uid: updated.uid,
            password: updated.password, isPermanent: updated.isPermanent, isPublic: updated.isPublic,
            moderators: updated.moderators, banned: updated.banned, muted: updated.muted }) : previous));
    }
    /** Parses actual positional router fields without skipping invalid channels or missing data. */
    static fromTag(tag, options = {}) {
        const limits = localOptions(options), root = restore(writeTo(tag, limits), limits), data = children(root);
        if (data[0]?.type !== TagType.BYTE || data[1]?.type !== TagType.STRUCT)
            throw new DecodeError('E_FORMAT', 'Missing chat router fields');
        const result = new ChatChannelManager(data[0].getByte(), children(data[1]).map(channel => ChatChannel.fromTag(channel, limits)), limits);
        remember(result, root, result.fields(), limits);
        return result;
    }
    /** Rebuilds the real positional root while retaining original names and additional fields. */
    toTag() {
        const fields = this.fields(), result = render(this, fields, Tags.struct(null, fields), this.options, []);
        writeTo(result, this.options);
        return result;
    }
    /** Writes unchanged input byte-exactly; edits retain compression, file version and trailing bytes. */
    toBuffer() {
        const root = this.toTag(), document = documents.get(this);
        return document ? document.toBuffer(root) : writeTo(root, this.options);
    }
    /** Reads with caller-selected limits, charging shared file budgets exactly once. */
    static fromBuffer(data, options = {}) {
        const document = readTagDocument(data, options), limits = localOptions(options);
        // Internal snapshots have a two-byte prefix even when the original GZIP payload has none.
        if (document.compressed)
            limits.maxInflatedBytes = Math.min(Number.MAX_SAFE_INTEGER, (limits.maxInflatedBytes ?? 256 * 1024 * 1024) + 2);
        const result = ChatChannelManager.fromTag(document.root, limits);
        documents.set(result, document);
        return result;
    }
    /** Describes the router version and number of complete channel records. */
    toString() { return `ChatChannelManager(v${this.version}, ${this.records.length} channels)`; }
    /** Applies root snapshots, original envelope and output limits to a replacement collection. */
    updated(channels) {
        const result = inherit(this, new ChatChannelManager(this.version, channels, this.options)), document = documents.get(this);
        if (document)
            documents.set(result, document);
        result.toBuffer();
        return result;
    }
    /** Current known root fields; saved names are restored by the source snapshot. */
    fields() {
        return [Tags.byte('VERSION', this.version), Tags.struct('CHANNELS', this.records.map(channel => channel.toTag()))];
    }
}
