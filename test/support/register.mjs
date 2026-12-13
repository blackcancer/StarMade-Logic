/** @fileoverview Browser import aliases resolved to the same pinned source files as production bundles. */
import {register} from 'node:module';
register('./web-loader.mjs',import.meta.url);
