export interface StarMadeLodCacheOptions {
    sourcePath: string;
    /** Include generator version, palette/texture identity and all rendering options. */
    configurationKey: string;
    signal?: AbortSignal;
}
export interface StarMadeLodCacheSegment {
    key: string;
    /** Hash the segment and every neighbour/dependency that affects its geometry or light. */
    dependencyKey: string;
    /** One encoded segment/level, at most 256 MiB. */
    build: () => Uint8Array | Promise<Uint8Array>;
}
export interface StarMadeLodCacheEntry {
    key: string;
    dependencyKey: string;
    payload: Uint8Array;
    reused: boolean;
}
export interface StarMadeLodCacheResult {
    directory: string;
    sourceFingerprint: string;
    configurationKey: string;
    entries: StarMadeLodCacheEntry[];
    reused: number;
    built: number;
}
/** DATA/entity.0.0.0.smd3 -> DATA/entity.0.0.0/. Never writes the source file. */
export declare function getStarMadeLodCacheDirectory(sourcePath: string): string;
/** Returns undefined for absent, stale or damaged data; ownership/IO errors are explicit. */
export declare function readStarMadeLodCache(options: StarMadeLodCacheOptions): Promise<StarMadeLodCacheResult | undefined>;
/**
 * Builds a complete atomic snapshot. Segments with unchanged dependency keys are reused
 * even when another part of the SMD3 changed. The caller owns dependency completeness.
 * Generation files are immutable: concurrent readers keep a consistent old snapshot.
 * Superseded files are retained; removing this derived directory clears the cache.
 */
export declare function buildStarMadeLodCache(options: StarMadeLodCacheOptions & {
    segments: readonly StarMadeLodCacheSegment[];
    /** Fingerprint captured before decoding; prevents publishing data from an older source snapshot. */
    expectedSourceFingerprint?: string;
}): Promise<StarMadeLodCacheResult>;
//# sourceMappingURL=lodCache.d.ts.map