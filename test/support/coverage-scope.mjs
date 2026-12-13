/** @fileoverview Complete maintained application source inventory, including unloaded files. */
import {readdir} from 'node:fs/promises';
export const root=new URL('../../',import.meta.url);
// These are compiled distributions, not independently maintained implementations.
// Their owned input sources remain in the inventory; SDK dependencies are third party.
export const generated={'web/native/bundle.js':'web/native/runtime.js (plus imported owned modules)','web/native/decoder.js':'scripts/browser-decoder-entry.js (plus browser adapters)'};
export async function applicationFiles(){
 const files=[];
 async function walk(dir){for(const item of await readdir(new URL(dir,root),{withFileTypes:true})){const name=dir+item.name;if(item.isDirectory())await walk(name+'/');else if(name.endsWith('.js')&&!Object.hasOwn(generated,name))files.push(name);}}
 await walk('src/');await walk('web/');
 files.push('scripts/browser-buffer.js','scripts/browser-decoder-entry.js','scripts/browser-zlib.js','scripts/decoder-entry.mjs','scripts/load-decoder.mjs','scripts/start.mjs','scripts/simulate.mjs');
 return files.sort();
}
