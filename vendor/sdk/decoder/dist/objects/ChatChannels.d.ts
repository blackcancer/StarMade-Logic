/**
 * @fileoverview Immutable server chat channels with strict historical schemas and retained Tag envelopes.
 * Server versions 0/1 store password and permanence at slots 4/5; version 2 adds
 * the muted list at slot 4 and stores password/permanence/public at slots 5/6/7.
 * @author InitSysRev
 * @version 2.0.0
 */
import { Tag } from '../core/Tag.js';
import { type TagReadOptions } from '../core/TagParser.js';
/** Named editable values; the saved server version remains explicit and immutable. */
export interface ChatChannelFields {
    uid: string;
    password: string;
    isPermanent: boolean;
    isPublic: boolean;
    moderators: readonly string[];
    banned: readonly string[];
    muted: readonly string[];
}
/** An immutable saved server channel; historical versions remain unchanged during edits. */
export declare class ChatChannel implements ChatChannelFields {
    readonly uid: string;
    readonly password: string;
    readonly isPermanent: boolean;
    readonly isPublic: boolean;
    readonly version: number;
    private readonly mods;
    private readonly bans;
    private readonly mutes;
    private readonly options;
    /** Creates a channel in an explicit server schema; versions 0/1 cannot encode mutes or private visibility. */
    constructor(uid: string, password: string, isPermanent: boolean, isPublic: boolean, moderators: readonly string[], banned: readonly string[], muted: readonly string[], version?: number, options?: TagReadOptions);
    /** Detached moderator names, preserving the stored spelling and order. */
    get moderators(): string[];
    /** Detached banned player names. */
    get banned(): string[];
    /** Detached muted player names; absent in historical versions. */
    get muted(): string[];
    /** Returns a validated immutable edit while retaining the saved version and unmodelled fields. */
    with(changes: Partial<ChatChannelFields>): ChatChannel;
    /** Parses required slots for server versions 0/1/2 and snapshots every additional field. */
    static fromTag(tag: Tag, options?: TagReadOptions): ChatChannel;
    /** Rebuilds changed known fields and returns a detached, budget-checked Tag tree. */
    toTag(): Tag;
    /** Describes channel visibility and moderator count without exposing its password. */
    toString(): string;
    /** Current values mapped to the actual historical field positions. */
    private fields;
}
/** Complete immutable router archive with positional channel records and lossless file edits. */
export declare class ChatChannelManager {
    readonly version: number;
    private readonly records;
    private readonly options;
    /** Creates a version-zero router and snapshots its unique channel collection within the Tag limits. */
    constructor(version: number, channels: readonly ChatChannel[], options?: TagReadOptions);
    /** Detached list of immutable channels. */
    get channels(): ChatChannel[];
    /** Looks up the exact stored channel identifier. */
    find(uid: string): ChatChannel | undefined;
    /** Detached permanent-channel selection. */
    get permanentChannels(): ChatChannel[];
    /** Detached public-channel selection. */
    get publicChannels(): ChatChannel[];
    /** Adds a distinct channel while retaining every existing record and the original file envelope. */
    addChannel(channel: ChatChannel): ChatChannelManager;
    /** Removes the exact channel UID, retaining all unrelated fields and records. */
    removeChannel(uid: string): ChatChannelManager;
    /** Edits one existing record; its original schema and extensions survive a newly constructed replacement. */
    updateChannel(uid: string, updated: ChatChannel): ChatChannelManager;
    /** Parses actual positional router fields without skipping invalid channels or missing data. */
    static fromTag(tag: Tag, options?: TagReadOptions): ChatChannelManager;
    /** Rebuilds the real positional root while retaining original names and additional fields. */
    toTag(): Tag;
    /** Writes unchanged input byte-exactly; edits retain compression, file version and trailing bytes. */
    toBuffer(): Buffer;
    /** Reads with caller-selected limits, charging shared file budgets exactly once. */
    static fromBuffer(data: Buffer | Uint8Array, options?: TagReadOptions): ChatChannelManager;
    /** Describes the router version and number of complete channel records. */
    toString(): string;
    /** Applies root snapshots, original envelope and output limits to a replacement collection. */
    private updated;
    /** Current known root fields; saved names are restored by the source snapshot. */
    private fields;
}
