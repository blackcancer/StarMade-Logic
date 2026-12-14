import { bakeNativeBlueprint, nativeBakeInput } from './nativeBake.js';
async function fingerprint(input) {
    const { entities, blockDefinitions, triangles, renderedLodBlockKeys, layout, occlusionFloor } = input;
    const blocks = entities.map(({ name, offset, segments }) => [name, offset, segments.map(({ x, y, z, blocks }) => {
            const cells = [];
            blocks.forEach((block, i) => cells.push(i, block));
            return [x, y, z, cells];
        })]);
    const json = JSON.stringify([blocks, [...blockDefinitions], [...triangles], [...renderedLodBlockKeys], layout, occlusionFloor]);
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(json));
    return 'native-v2:' + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}
function openCache(factory) {
    return new Promise((resolve, reject) => {
        const request = factory.open('StarMade-3D-bakes', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('scenes');
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}
function access(db, key, value) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction('scenes', value ? 'readwrite' : 'readonly');
        const store = tx.objectStore('scenes');
        const request = value ? store.put(value, key) : store.get(key);
        tx.onabort = () => reject(tx.error);
        tx.oncomplete = () => resolve(request.result);
    });
}
/** Run in a module worker or directly. Storage errors never suppress a valid render. */
export async function executeBakeJob({ input, cache }) {
    let db;
    let key = '';
    let cacheStatus = 'disabled';
    try {
        if (cache) {
            try {
                key = await fingerprint(input);
                db = await openCache(indexedDB);
                const bake = await access(db, key);
                if (bake)
                    return { bake, cacheStatus: 'hit' };
                cacheStatus = 'miss';
            }
            catch {
                cacheStatus = 'unavailable';
            }
        }
        const bake = bakeNativeBlueprint(input);
        if (db) {
            try {
                await access(db, key, bake);
            }
            catch {
                cacheStatus = 'unavailable';
            }
        }
        return { bake, cacheStatus };
    }
    finally {
        db?.close();
    }
}
/** Transfer ownership of the large geometry and light buffers back to the page. */
export function bakeTransfers(result) {
    const buffers = new Set();
    for (const batch of result.bake.batches) {
        for (const mesh of [batch.opaque, batch.blended]) {
            if (!mesh)
                continue;
            for (const array of [mesh.indices, mesh.atlas.data, ...mesh.attributes.map(a => a[1])]) {
                buffers.add(array.buffer);
            }
        }
    }
    return [...buffers];
}
export async function prepareNativeBake(options, signal, { worker, cache = true } = {}) {
    signal.throwIfAborted();
    const job = { input: nativeBakeInput(options), cache };
    if (worker) {
        try {
            const task = worker();
            let abort;
            try {
                return await new Promise((resolve, reject) => {
                    task.onmessage = event => resolve(event.data);
                    task.onerror = reject;
                    task.onmessageerror = reject;
                    abort = () => reject(signal.reason);
                    signal.addEventListener('abort', abort, { once: true });
                    task.postMessage(job);
                });
            }
            finally {
                signal.removeEventListener('abort', abort);
                task.terminate();
            }
        }
        catch {
            signal.throwIfAborted();
        }
    }
    const result = await executeBakeJob(job);
    signal.throwIfAborted();
    return result;
}
//# sourceMappingURL=bakeCache.js.map