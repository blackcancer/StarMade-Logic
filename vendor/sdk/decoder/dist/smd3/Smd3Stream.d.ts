/** @fileoverview Demand-driven SMD3 region reads with compact block words. */
import fs from 'node:fs';
import type { DecodeDiagnostic } from '../core/DecodeError.js';
import type { Smd3ParseOptions } from './Smd3Parser.js';
import { type RandomAccessSource } from './Smd3Access.js';
/** Source-bound options; one yielded segment owns 128 KiB of block words. */
export interface Smd3StreamOptions extends Smd3ParseOptions {
    /** Stop before the next I/O or segment decode when aborted. */
    signal?: AbortSignal;
    /** Maximum non-empty table slots to visit, default 4,096. */
    maxSegments?: number;
}
/** One complete region record, converted to the SDK's canonical v7 word layout. */
export interface Smd3StreamSegment {
    readonly kind: 'segment';
    readonly slot: number;
    readonly headerVersion: number;
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly lastChanged: bigint;
    readonly version: number;
    readonly blockCount: number;
    readonly words: Uint32Array;
}
/** Terminal outcome; an error is never mislabeled as complete. */
export interface StreamEnd {
    readonly kind: 'end';
    readonly status: 'complete' | 'partial' | 'error' | 'cancelled';
    readonly segments: number;
    readonly diagnostics: readonly DecodeDiagnostic[];
}
/** Events yielded by a standalone SMD3 stream. */
export type Smd3StreamEvent = Smd3StreamSegment | StreamEnd;
/** Converts a thrown read/format error into a stable diagnostic. */
export declare function streamDiagnostic(error: unknown, location?: string): DecodeDiagnostic;
/** Reads a full range or throws; never returns a truncated record. */
export declare function readExact(handle: fs.promises.FileHandle, offset: number, length: number): Promise<Buffer>;
/** Yields complete segments on request, followed by an explicit terminal status. */
export declare function streamSmd3(source: string | Uint8Array | RandomAccessSource, options?: Smd3StreamOptions): AsyncGenerator<Smd3StreamEvent>;
