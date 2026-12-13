/**
 * @fileoverview config/SbvSubtitles
 *
 * Parser/writer for StarMade .sbv subtitle files.
 *
 * StarMade reads these files through SvbSubtitleManager: a cue starts with
 * "HH:MM:SS.mmm,HH:MM:SS.mmm", followed by one or more non-empty text lines.
 * Empty lines separate cues.
 */
/**
 * One timed subtitle cue from a StarMade SBV file.
 */
export interface SbvSubtitleCue {
    readonly startMs: number;
    readonly endMs: number;
    readonly lines: readonly string[];
}
/**
 * Describes the SbvSubtitleFile data shape used by StarMade configuration loading, editing, and metadata enrichment.
 */
export interface SbvSubtitleFile {
    readonly cues: readonly SbvSubtitleCue[];
}
/**
 * Parses SbvTimeCode for StarMade configuration loading, editing, and metadata enrichment.
 *
 * @param input - Input value for the parseSbvTimeCode operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSbvTimeCode(input: string): number;
/**
 * Handles the formatSbvTimeCode operation used by StarMade configuration loading, editing, and metadata enrichment.
 *
 * @param ms - Input value for the formatSbvTimeCode operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function formatSbvTimeCode(ms: number): string;
/**
 * Parses SbvSubtitles for StarMade configuration loading, editing, and metadata enrichment.
 *
 * @param input - Input value for the parseSbvSubtitles operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function parseSbvSubtitles(input: string | Uint8Array): SbvSubtitleFile;
/**
 * Writes SbvSubtitles to the StarMade binary representation.
 *
 * @param file - Input value for the writeSbvSubtitles operation.
 * @returns The computed StarMade-Decoder value.
 */
export declare function writeSbvSubtitles(file: SbvSubtitleFile): string;
