import type { BlueprintStreamEvent, BlueprintStreamOptions } from './BlueprintStream.js';
import { ZipStreamIndex } from './ZipStreamIndex.js';
import type { ZipStreamEntry } from './ZipStreamIndex.js';
/** Writes one checked ZIP entry incrementally to an isolated temporary region. */
export declare function spoolRegion(zip: ZipStreamIndex, entry: ZipStreamEntry, signal?: AbortSignal): Promise<string>;
/** Iterates a .sment path using a bounded central index and progressive large-entry extraction. */
export declare function streamSment(filename: string, options?: BlueprintStreamOptions): AsyncGenerator<BlueprintStreamEvent>;
