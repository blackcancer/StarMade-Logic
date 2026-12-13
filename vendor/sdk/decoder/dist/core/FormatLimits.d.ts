/** Caller-selected resource ceilings, independent from game/server policy. */
export interface FormatLimits {
    maxBytes?: number;
    maxEntries?: number;
}
/** Validates limits once, retaining zero as a valid empty-only budget. */
export declare function formatLimits(options?: FormatLimits): Required<FormatLimits>;
/** Checks a collection before cloning or allocating its members. */
export declare function checkEntryCount(count: number, limits: Required<FormatLimits>): void;
/** Takes a detached byte snapshot after checking the input/output byte budget. */
export declare function formatBytes(input: string | Uint8Array, limits: Required<FormatLimits>): Buffer;
/** Decodes text strictly so damaged bytes never become silently substituted characters. */
export declare function formatText(input: Uint8Array): string;
/** Records the canonical baseline used to recognize unchanged and reverted edits. */
export declare function rememberFormatSource(model: object, raw: Uint8Array, canonical: Uint8Array): void;
/** Retains the original envelope across an immutable edit. */
export declare function inheritFormatSource<T extends object>(source: object, target: T): T;
/** Returns original bytes for unchanged data; changed records use the canonical writer. */
export declare function formatOutput(model: object, canonical: Uint8Array, limits: Required<FormatLimits>): Buffer;
