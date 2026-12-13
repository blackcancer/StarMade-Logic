import { type FormatLimits } from '../core/FormatLimits.js';
import { type WorldSeedFile } from './WorldSeed.js';
/** Immutable .seed value; the wire representation contains exactly one signed int64. */
export declare class WorldSeedDocument implements WorldSeedFile {
    readonly seed: bigint;
    private readonly limits;
    /** Creates an exact seed without accepting imprecise JavaScript numbers. */
    constructor(seed: bigint, options?: FormatLimits);
    /** Parses exactly eight bytes within a caller-selected byte budget. */
    static fromBuffer(input: Uint8Array, options?: FormatLimits): WorldSeedDocument;
    /** Returns a new value retaining the caller's limits. */
    withSeed(seed: bigint): WorldSeedDocument;
    /** Returns detached big-endian bytes, identical for equal seed values. */
    toBuffer(): Buffer;
    /** JSON decimal strings retain the full signed 64-bit value. */
    toJSON(): {
        seed: string;
    };
}
