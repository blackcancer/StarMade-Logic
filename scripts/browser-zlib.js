/** @fileoverview Browser DEFLATE adapters; SMTPL itself is not compressed. @module browser-zlib */
import {unzlibSync,zlibSync,inflateSync as rawInflate,deflateSync as rawDeflate} from '../vendor/sdk/three/addons/libs/fflate.module.js';
export const inflateSync=data=>Buffer.from(unzlibSync(data));
export const deflateSync=data=>Buffer.from(zlibSync(data));
export const inflateRawSync=data=>Buffer.from(rawInflate(data));
export const deflateRawSync=data=>Buffer.from(rawDeflate(data));
