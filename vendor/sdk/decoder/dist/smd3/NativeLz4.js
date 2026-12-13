/** @fileoverview Explicit Node-API codec selection for SMD3 batches. */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
/** Loads the optional local addon; passing a filename selects a custom build. */
export function loadNativeSmd3Lz4(filename = fileURLToPath(new URL('../native/smd3-lz4.node', import.meta.url))) {
    return createRequire(import.meta.url)(filename);
}
