const cancelled = () => new DOMException('Asset request released or cancelled', 'AbortError');
/** Cache lifetime is explicit: one acquisition per consumer, exactly one disposal after the last release. */
export class InspectionResourceManager {
    load;
    destroy;
    diagnostic;
    entries = new Map();
    closed = false;
    constructor(load, destroy, diagnostic = () => { }) {
        this.load = load;
        this.destroy = destroy;
        this.diagnostic = diagnostic;
    }
    acquire(key, request = {}) {
        if (this.closed)
            throw new Error('Resource manager disposed');
        if (request.signal?.aborted)
            return { value: Promise.reject(cancelled()), release() { } };
        let entry = this.entries.get(key);
        if (!entry) {
            entry = { controller: new AbortController(), subscribers: new Set(), ready: false, progress: { loaded: 0, total: null } };
            this.entries.set(key, entry);
            this.start(key, entry);
        }
        const current = entry;
        let released = false;
        let subscriber;
        const release = () => {
            if (released)
                return;
            released = true;
            request.signal?.removeEventListener('abort', release);
            current.subscribers.delete(subscriber);
            subscriber.reject(cancelled());
            if (current.subscribers.size === 0) {
                if (this.entries.get(key) === current)
                    this.entries.delete(key);
                current.controller.abort();
                if (current.ready)
                    this.destroy(current.value);
            }
        };
        const value = new Promise((resolve, reject) => { subscriber = { resolve, reject, progress: request.progress, release }; });
        current.subscribers.add(subscriber);
        request.signal?.addEventListener('abort', release, { once: true });
        if (current.ready)
            subscriber.resolve(current.value);
        request.progress?.(current.progress);
        return { value, release };
    }
    start(key, entry) {
        Promise.resolve().then(() => this.load(key, entry.controller.signal, progress => {
            entry.progress = progress;
            for (const subscriber of entry.subscribers)
                subscriber.progress?.(progress);
        })).then(value => {
            if (entry.subscribers.size === 0) {
                this.destroy(value);
                return;
            }
            entry.ready = true;
            entry.value = value;
            for (const subscriber of entry.subscribers)
                subscriber.resolve(value);
        }, error => {
            if (this.entries.get(key) === entry)
                this.entries.delete(key);
            if (!entry.controller.signal.aborted)
                this.diagnostic({ code: 'asset-load-failed', message: `${key}: ${String(error)}` });
            for (const subscriber of entry.subscribers)
                subscriber.reject(error);
        });
    }
    dispose() {
        this.closed = true;
        for (const entry of this.entries.values())
            for (const subscriber of [...entry.subscribers])
                subscriber.release();
        this.entries.clear();
    }
}
//# sourceMappingURL=resources.js.map