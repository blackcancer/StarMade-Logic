/** @fileoverview Bounded worker pool for independent file validation and serialization. */
import { once } from 'node:events';
import { Worker } from 'node:worker_threads';
import { boundedInteger, DecodeError } from '../core/DecodeError.js';
/** Reusable file workers with explicit backpressure. Close after the final batch. */
export class DocumentPool {
    concurrency;
    slots = new Set();
    closing;
    /** Allocates workers lazily, up to 32 simultaneous files. */
    constructor(concurrency = 2) {
        this.concurrency = concurrency;
        if (!boundedInteger(concurrency, 'concurrency', 32))
            throw new DecodeError('E_RANGE', 'At least one worker is required');
    }
    /** Starts one ESM worker and releases its slot on failure or shutdown. */
    start() {
        const worker = new Worker(new URL(import.meta.resolve('./DocumentWorker.js')), {
            execArgv: process.execArgv.filter(arg => arg.startsWith('--import=')),
        });
        const slot = { worker };
        this.slots.add(slot);
        worker.on('message', (result) => {
            slot.pending.resolve(result);
            slot.pending = undefined;
        });
        worker.on('error', (error) => {
            this.slots.delete(slot);
            slot.pending?.reject(error);
            slot.pending = undefined;
        });
        worker.on('exit', () => {
            this.slots.delete(slot);
            slot.pending?.reject(new DecodeError('E_IO', 'Document worker stopped'));
        });
        return slot;
    }
    /** Submits one file. Await completion before exceeding concurrency. Codec errors are returned as diagnostics. */
    async run(task) {
        if (this.closing)
            throw new DecodeError('E_CONFLICT', 'Document pool is closed');
        let slot = [...this.slots].find(item => !item.pending);
        if (!slot) {
            if (this.slots.size >= this.concurrency)
                throw new DecodeError('E_LIMIT', 'All document workers are busy');
            slot = this.start();
        }
        const { path, format, maxInputBytes, operation } = task;
        return new Promise((resolve, reject) => {
            slot.worker.postMessage({ path, format, maxInputBytes, operation });
            slot.pending = { resolve, reject };
        });
    }
    /** Stops all threads. In-flight requests that cannot finish reject with E_IO. */
    async close() {
        this.closing ??= Promise.all([...this.slots].map(async (slot) => {
            if (slot.pending)
                await slot.worker.terminate();
            else {
                const exited = once(slot.worker, 'exit');
                slot.worker.postMessage(null);
                await exited;
            }
        })).then(() => undefined);
        return this.closing;
    }
}
