import { type FormatLimits } from '../core/FormatLimits.js';
import { type SbvSubtitleCue, type SbvSubtitleFile } from './SbvSubtitles.js';
/** Immutable subtitle cues in source order, with an independent chronological lookup index. */
export declare class SubtitleDocument implements SbvSubtitleFile {
    #private;
    private readonly data;
    private readonly starts;
    private readonly limits;
    /** Validates timestamps and serializable cue text, retaining overlaps and source ordering. */
    constructor(cues: readonly SbvSubtitleCue[], options?: FormatLimits);
    /** Reads bounded strict UTF-8 and preserves exact source bytes until data changes. */
    static fromBuffer(input: string | Uint8Array, options?: FormatLimits): SubtitleDocument;
    /** Detached cues in source order. */
    get cues(): SbvSubtitleCue[];
    /** Looks up active cues in source order using half-open ranges [start,end). */
    at(timeMs: number): SbvSubtitleCue[];
    /** Replaces a cue or appends at the current length. */
    set(index: number, cue: SbvSubtitleCue): SubtitleDocument;
    /** Removes an existing cue; a resulting empty document is invalid SBV. */
    remove(index: number): SubtitleDocument;
    /** Shifts stored timestamps, rejecting negative results and safe-integer overflow. */
    shift(milliseconds: number): SubtitleDocument;
    /** Serializes cues and retains original bytes after a semantic edit/revert. */
    toBuffer(): Buffer;
    /** Detached JSON projection. */
    toJSON(): SbvSubtitleFile;
}
