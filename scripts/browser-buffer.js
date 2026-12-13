/** @fileoverview Browser Buffer adapter for the unchanged Decoder implementation. @module browser-buffer */
export {Buffer} from '../vendor/sdk/buffer/index.js';

/** Decoder checks byte slices before using its ASCII fast path. */
export const isAscii = bytes => bytes.every(byte => byte < 128);
/** Match node:os for the Decoder's native Uint32Array reads. */
export default {endianness: (probe = new Uint16Array([1]).buffer) => new Uint8Array(probe)[0] ? 'LE' : 'BE'};
