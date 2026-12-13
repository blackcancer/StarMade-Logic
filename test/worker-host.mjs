/**
 * @fileoverview Node worker-thread harness for the actual browser worker entry.
 * Only the message-event plumbing is adapted. This does NOT test browser worker
 * startup, content security policy enforcement, DOM or rendering.
 * @module worker-host
 * @author InitSysRev
 */
'use strict';
import { parentPort } from 'node:worker_threads';
globalThis.self = {
  postMessage(value) { parentPort.postMessage(value); },
  addEventListener(name,handler) {
    if (name !== 'message') throw new Error(`Unsupported harness event: ${name}`);
    parentPort.on('message',data => handler({data}));
  },
};
await import('../web/simulation-worker.js');
