/** Calendar fields as stored by the game; no timezone is present in a chatlog. */
export interface ChatLogCalendar {
    readonly year: number;
    readonly month: number;
    readonly day: number;
    readonly hour: number;
    readonly minute: number;
    readonly second: number;
}
/** One valid channel or direct message. */
export interface ChatLogMessage {
    readonly kind: 'message';
    readonly raw: string;
    readonly timestamp: string;
    readonly calendar: ChatLogCalendar;
    readonly author: string;
    /** Present for the game's `[sender -> recipient]` direct-message syntax. */
    readonly recipient?: string;
    readonly message: string;
}
/** A complete line whose syntax or calendar date could not be interpreted. */
export interface ChatLogUnparsed {
    readonly kind: 'unparsed';
    readonly raw: string;
    readonly reason: 'format' | 'date' | 'author';
}
/** Parsed line without silently dropping damaged or unfamiliar records. */
export type ChatLogRecord = ChatLogMessage | ChatLogUnparsed;
/** File record with an absolute byte offset, suitable for panel rendering. */
export type ChatLogFileRecord = ChatLogRecord & {
    readonly byteOffset: number;
};
/** Serializable position for incremental polling across panel requests. */
export interface ChatLogCursor {
    readonly offset: number;
    /** Device and inode of the observed file; null when the file is absent. */
    readonly fileId: string | null;
}
/** One bounded history or incremental read. */
export interface ChatLogBatch {
    readonly records: readonly ChatLogFileRecord[];
    readonly cursor: ChatLogCursor;
    /** Older history was skipped to respect a byte or line limit. */
    readonly truncated: boolean;
    /** The previous file was replaced, shortened or removed. */
    readonly reset: boolean;
    /** Additional complete lines remain available without waiting for an append. */
    readonly hasMore: boolean;
}
/** Resource ceilings applied independently to each history or poll call. */
export interface ChatLogReadOptions {
    /** Maximum bytes read in one call, default 1 MiB. */
    readonly maxBytes?: number;
    /** Maximum records returned in one call, default 1,000. */
    readonly maxLines?: number;
    /** Maximum bytes in a single line before its newline, default 64 KiB. */
    readonly maxLineBytes?: number;
}
/** Parses one complete StarMade chatlog line, including direct-message authors. */
export declare function parseChatLogLine(raw: string): ChatLogRecord;
/** Reads recent history and polls appended complete lines from one safe filename. */
export declare class ChatLogReader {
    readonly gameDirectory: string;
    readonly fileName: string;
    readonly maxBytes: number;
    readonly maxLines: number;
    readonly maxLineBytes: number;
    /** Selects a game directory and a single `.txt` basename under chatlogs/. */
    constructor(gameDirectory: string, fileName?: string, options?: ChatLogReadOptions);
    /** Returns the newest complete lines without loading the full file. */
    readRecent(): ChatLogBatch;
    /** Reads the next complete lines; a changed or shortened file restarts at byte zero. */
    poll(cursor: ChatLogCursor): ChatLogBatch;
    /** Opens a regular file under a real, non-symlinked game/chatlogs directory. */
    private openFile;
}
