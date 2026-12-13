/** @fileoverview Bounded SBV cue editing and timeline lookup without media rendering. */
import { DecodeError, boundedInteger } from '../core/DecodeError.js';
import { checkEntryCount, formatBytes, formatLimits, formatOutput, formatText, inheritFormatSource, rememberFormatSource } from '../core/FormatLimits.js';
import { parseSbvSubtitles, writeSbvSubtitles } from './SbvSubtitles.js';
/** Immutable subtitle cues in source order, with an independent chronological lookup index. */
export class SubtitleDocument {
    data;
    starts;
    #maxEnd;
    limits;
    /** Validates timestamps and serializable cue text, retaining overlaps and source ordering. */
    constructor(cues, options = {}) {
        this.limits = formatLimits(options);
        checkEntryCount(cues.length, this.limits);
        if (!cues.length)
            throw new DecodeError('E_FORMAT', 'SBV requires at least one cue');
        this.data = Object.freeze(cues.map(cue => {
            boundedInteger(cue.startMs, 'cue start');
            boundedInteger(cue.endMs, 'cue end');
            if (cue.endMs < cue.startMs || !cue.lines.length)
                throw new DecodeError('E_FORMAT', 'Invalid cue range or missing text');
            const lines = cue.lines.map(line => {
                if (typeof line !== 'string' || !line.trim() || line.trim() !== line || /[\r\n]/.test(line))
                    throw new DecodeError('E_FORMAT', 'Cue text requires nonempty individual lines');
                formatBytes(line, this.limits);
                return line;
            });
            return Object.freeze({ startMs: cue.startMs, endMs: cue.endMs, lines: Object.freeze(lines) });
        }));
        this.starts = this.data.map((cue, index) => ({ index, start: cue.startMs })).sort((left, right) => left.start - right.start);
        // Balanced interval tree laid out in start order. A subtree can be skipped
        // when it has already ended, even if an earlier cue spans the whole file.
        this.#maxEnd = new Float64Array(cues.length);
        const build = (lo, hi) => {
            if (lo === hi)
                return 0;
            const mid = (lo + hi) >>> 1;
            return this.#maxEnd[mid] = Math.max(this.data[this.starts[mid].index].endMs, build(lo, mid), build(mid + 1, hi));
        };
        build(0, cues.length);
        Object.freeze(this);
    }
    /** Reads bounded strict UTF-8 and preserves exact source bytes until data changes. */
    static fromBuffer(input, options = {}) {
        const bytes = formatBytes(input, formatLimits(options));
        const result = new SubtitleDocument(parseSbvSubtitles(formatText(bytes)).cues, options);
        rememberFormatSource(result, bytes, Buffer.from(writeSbvSubtitles(result)));
        return result;
    }
    /** Detached cues in source order. */
    get cues() { return this.data.map(cue => ({ ...cue, lines: [...cue.lines] })); }
    /** Looks up active cues in source order using half-open ranges [start,end). */
    at(timeMs) {
        boundedInteger(timeMs, 'subtitle time');
        const hits = [];
        const search = (lo, hi) => {
            if (lo === hi || this.starts[lo].start > timeMs)
                return;
            const mid = (lo + hi) >>> 1;
            if (this.#maxEnd[mid] <= timeMs)
                return;
            search(lo, mid);
            const { index, start } = this.starts[mid];
            if (start <= timeMs && this.data[index].endMs > timeMs)
                hits.push(index);
            search(mid + 1, hi);
        };
        search(0, this.starts.length);
        return hits.sort((a, b) => a - b).map(index => ({ ...this.data[index], lines: [...this.data[index].lines] }));
    }
    /** Replaces a cue or appends at the current length. */
    set(index, cue) {
        boundedInteger(index, 'cue index', this.data.length);
        const cues = this.cues;
        cues[index] = cue;
        return inheritFormatSource(this, new SubtitleDocument(cues, this.limits));
    }
    /** Removes an existing cue; a resulting empty document is invalid SBV. */
    remove(index) {
        boundedInteger(index, 'cue index', this.data.length - 1);
        const cues = this.cues;
        cues.splice(index, 1);
        return inheritFormatSource(this, new SubtitleDocument(cues, this.limits));
    }
    /** Shifts stored timestamps, rejecting negative results and safe-integer overflow. */
    shift(milliseconds) {
        if (!Number.isSafeInteger(milliseconds))
            throw new DecodeError('E_RANGE', 'Subtitle offset must be a safe integer');
        return inheritFormatSource(this, new SubtitleDocument(this.data.map(cue => ({ ...cue,
            startMs: cue.startMs + milliseconds, endMs: cue.endMs + milliseconds })), this.limits));
    }
    /** Serializes cues and retains original bytes after a semantic edit/revert. */
    toBuffer() { return formatOutput(this, Buffer.from(writeSbvSubtitles(this)), this.limits); }
    /** Detached JSON projection. */
    toJSON() { return { cues: this.cues }; }
}
