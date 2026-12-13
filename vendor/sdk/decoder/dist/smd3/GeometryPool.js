/** @fileoverview Reusable bounded workers with exclusive stream ownership. */
import { Worker } from 'node:worker_threads';
import { DecodeError, boundedInteger } from '../core/DecodeError.js';
/** One stream at a time. Workers are started lazily and retained until close(). */
export class GeometryPool {
    size;
    execArgv;
    threads = new Map();
    busy = false;
    closed = false;
    /** Sets the maximum parallel decoders (1–32) and optional Node worker arguments. */
    constructor(size, execArgv = []) {
        this.size = size;
        this.execArgv = execArgv;
        if (!boundedInteger(size, 'workers', 32))
            throw new DecodeError('E_RANGE', 'At least one worker required');
    }
    /** Reserves all lanes until the stream drains or returns. */
    acquire() {
        if (this.busy || this.closed)
            throw new DecodeError('E_CONFLICT', 'Pool busy or closed');
        this.busy = true;
    }
    /** Releases a drained stream. */
    release() {
        this.busy = false;
    }
    /** Consumes an exclusively owned input buffer on an idle lane. */
    async decode(lane, bytes, options) {
        if (this.closed)
            throw new DecodeError('E_CONFLICT', 'Pool closed');
        boundedInteger(lane, 'worker lane', this.size - 1);
        let worker = this.threads.get(lane);
        if (!worker) {
            worker = new Worker(new URL('./GeometryWorker.js', import.meta.url), { execArgv: this.execArgv });
            this.threads.set(lane, worker);
        }
        const thread = worker;
        if (thread.listenerCount('message'))
            throw new DecodeError('E_CONFLICT', 'Worker lane busy');
        return new Promise((resolve, reject) => {
            const cleanup = () => {
                thread.off('message', receive);
                thread.off('error', fail);
                thread.off('exit', fail);
            };
            const fail = (reason) => {
                cleanup();
                this.threads.delete(lane);
                reject(new DecodeError('E_IO', 'SMD3 worker stopped', { cause: reason }));
            };
            const receive = (response) => {
                cleanup();
                const d = response.error;
                if (d)
                    reject(new DecodeError(d.code, d.message, d));
                else
                    resolve(response.value);
            };
            thread.once('message', receive);
            thread.once('error', fail);
            thread.once('exit', fail);
            thread.postMessage({ bytes, options }, [bytes]);
        });
    }
    /** Terminates all workers, rejecting outstanding requests. */
    async close() {
        this.closed = true;
        await Promise.all([...this.threads.values()].map((worker) => worker.terminate()));
        this.threads.clear();
    }
}
