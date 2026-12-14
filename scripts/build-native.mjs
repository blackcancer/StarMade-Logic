/**
 * @fileoverview Rebuild native browser and Node runtime bundles from pinned SDK distributions.
 * @module build-native
 * @remarks The packaged runtimes need no npm installation. Rebuilding requires esbuild 0.28.2.
 */
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
await mkdir(new URL('../vendor/runtime/',import.meta.url),{recursive:true});
const banner='/** @fileoverview Generated native runtime; rebuild with scripts/build-native.mjs. See vendor/THIRD_PARTY_NOTICES.md. */';
await build({absWorkingDir:root,entryPoints:['scripts/decoder-entry.mjs'],bundle:true,platform:'node',format:'esm',target:'node24',outfile:'vendor/runtime/decoder.js',banner:{js:banner}});
await build({absWorkingDir:root,entryPoints:['web/native/runtime.js'],bundle:true,platform:'browser',format:'iife',target:'es2023',minify:true,legalComments:'linked',outfile:'web/native/bundle.js',banner:{js:banner},alias:{three:root+'/vendor/sdk/three/build/three.module.js'}});
await build({absWorkingDir:root,entryPoints:['scripts/browser-decoder-entry.js'],bundle:true,platform:'browser',format:'iife',target:'es2023',minify:true,legalComments:'linked',outfile:'web/native/decoder.js',banner:{js:banner},inject:['scripts/browser-buffer.js'],alias:{'node:os':root+'/scripts/browser-buffer.js','node:buffer':root+'/scripts/browser-buffer.js','node:zlib':root+'/scripts/browser-zlib.js','base64-js':root+'/vendor/sdk/base64-js/index.js','ieee754':root+'/vendor/sdk/ieee754/index.js'}});
const paths=['vendor/runtime/decoder.js','web/native/bundle.js','web/native/decoder.js'];
await writeFile(root+'/vendor/runtime/checksums.json',JSON.stringify(Object.fromEntries(await Promise.all(paths.map(async path=>[path,createHash('sha256').update(await readFile(root+'/'+path)).digest('hex')]))),null,2)+'\n');
console.log('Built actual Decoder 2.5.2, StarMade-3D 1.4.2 and Three r164.1 runtime bundles.');
