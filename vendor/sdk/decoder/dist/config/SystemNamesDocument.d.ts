import { type FormatLimits } from '../core/FormatLimits.js';
import { type SystemNameSyllable, type SystemNamesFile } from './SystemNames.js';
/** Stored name-generator tokens; the SDK does not run the game naming algorithm. */
export declare class SystemNamesDocument implements SystemNamesFile {
    private readonly data;
    private readonly limits;
    /** Takes a validated snapshot of tokens and flags without interpreting generation rules. */
    constructor(syllables?: readonly SystemNameSyllable[], options?: FormatLimits);
    /** Parses bounded UTF-8 while retaining comments, whitespace and original line endings. */
    static fromBuffer(input: string | Uint8Array, options?: FormatLimits): SystemNamesDocument;
    /** Detached ordered tokens; duplicates retain their original meaning and position. */
    get syllables(): SystemNameSyllable[];
    /** Returns all tokens carrying one exact flag. */
    withFlag(flag: string): SystemNameSyllable[];
    /** Replaces one entry or appends at the current collection length. */
    set(index: number, syllable: SystemNameSyllable): SystemNamesDocument;
    /** Removes one existing entry; invalid indices fail instead of changing another entry. */
    remove(index: number): SystemNamesDocument;
    /** Writes canonical tokens after edits, preserving original bytes for unchanged/reverted data. */
    toBuffer(): Buffer;
    /** Detached JSON representation of stored tokens and flags. */
    toJSON(): SystemNamesFile;
}
