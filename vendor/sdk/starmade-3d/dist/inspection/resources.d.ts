import type { InspectionDiagnostic } from './analysis.js';
export interface AssetProgress {
    readonly loaded: number;
    readonly total: number | null;
}
export interface InspectionAssetHandle<T> {
    readonly value: Promise<T>;
    release(): void;
}
export interface InspectionAssetRequest {
    readonly signal?: AbortSignal;
    readonly progress?: (progress: AssetProgress) => void;
}
/** Cache lifetime is explicit: one acquisition per consumer, exactly one disposal after the last release. */
export declare class InspectionResourceManager<T> {
    private readonly load;
    private readonly destroy;
    private readonly diagnostic;
    private readonly entries;
    private closed;
    constructor(load: (key: string, signal: AbortSignal, progress: (value: AssetProgress) => void) => Promise<T>, destroy: (value: T) => void, diagnostic?: (diagnostic: InspectionDiagnostic) => void);
    acquire(key: string, request?: InspectionAssetRequest): InspectionAssetHandle<T>;
    private start;
    dispose(): void;
}
//# sourceMappingURL=resources.d.ts.map