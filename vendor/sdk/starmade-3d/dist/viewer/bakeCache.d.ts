import { type BakeInput, type NativeBake } from './nativeBake.js';
import type { NativeBlueprintOptions } from './buildNativeBlueprint.js';
export interface BakeJob {
    input: BakeInput;
    cache: boolean;
}
export interface BakeResult {
    bake: NativeBake;
    cacheStatus: 'hit' | 'miss' | 'disabled' | 'unavailable';
}
/** Run in a module worker or directly. Storage errors never suppress a valid render. */
export declare function executeBakeJob({ input, cache }: BakeJob): Promise<BakeResult>;
/** Transfer ownership of the large geometry and light buffers back to the page. */
export declare function bakeTransfers(result: BakeResult): ArrayBuffer[];
export interface BakeOptions {
    worker?: () => Worker;
    cache?: boolean;
}
export declare function prepareNativeBake(options: Omit<NativeBlueprintOptions, 'materials'>, signal: AbortSignal, { worker, cache }?: BakeOptions): Promise<BakeResult>;
//# sourceMappingURL=bakeCache.d.ts.map