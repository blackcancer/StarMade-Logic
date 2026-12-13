/** @fileoverview Bundle only pinned third-party codecs for browser and file:// use. */
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
const licenses=await Promise.all(['jsqr','fflate'].map(pkg=>readFile('node_modules/'+pkg+'/LICENSE','utf8')));
await build({stdin:{contents:"export {default as qr} from 'qrcode-generator';export {default as scan} from 'jsqr';export {zlibSync,unzlibSync} from 'fflate'",resolveDir:process.cwd()},bundle:true,format:'esm',minify:true,outfile:'assets/qr-codecs.js',banner:{js:'/*! qrcode-generator © 2009 Kazuhiko Arase (MIT, same terms as fflate)\n'+licenses.join('\n')+'*/'}});
