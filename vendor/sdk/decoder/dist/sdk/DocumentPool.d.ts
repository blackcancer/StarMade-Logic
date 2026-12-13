import { type DecodeDiagnostic } from '../core/DecodeError.js';
import type { DocumentFormat } from './Documents.js';
/** A filesystem task. Workers open their own inputs and use built-in factories. */
export interface DocumentTask {
    readonly path: string;
    readonly format?: DocumentFormat;
    readonly maxInputBytes?: number;
    readonly operation: 'validate' | 'roundtrip';
}
/** Validation returns the selected format. Round trips additionally return detached serialized bytes. */
export type DocumentTaskResult = {
    ok: true;
    format: DocumentFormat;
    bytes?: Uint8Array;
} | {
    ok: false;
    diagnostic: DecodeDiagnostic;
};
/** Reusable file workers with explicit backpressure. Close after the final batch. */
export declare class DocumentPool {
    readonly concurrency: number;
    private readonly slots;
    private closing?;
    /** Allocates workers lazily, up to 32 simultaneous files. */
    constructor(concurrency?: number);
    /** Starts one ESM worker and releases its slot on failure or shutdown. */
    private start;
    /** Submits one file. Await completion before exceeding concurrency. Codec errors are returned as diagnostics. */
    run(task: DocumentTask): Promise<DocumentTaskResult>;
    /** Stops all threads. In-flight requests that cannot finish reject with E_IO. */
    close(): Promise<void>;
}
