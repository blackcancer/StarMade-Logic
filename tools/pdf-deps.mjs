/** @fileoverview Bundle pinned third-party browser PDF libraries and licensed fonts. */
import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {zlibSync} from 'fflate';
const licenses=await Promise.all(['node_modules/pdfkit/LICENSE','node_modules/svg-to-pdfkit/LICENSE','/usr/share/doc/fonts-dejavu-core/copyright','/usr/share/doc/fonts-droid-fallback/copyright','/usr/share/common-licenses/Apache-2.0'].map(file=>readFile(file,'utf8')));
const result=await build({stdin:{contents:"export {default as PDFDocument} from 'pdfkit';export {default as render} from 'svg-to-pdfkit';",resolveDir:process.cwd()},bundle:true,format:'esm',platform:'browser',define:{'import.meta.url':JSON.stringify('file:///pdfkit.js')},minify:true,write:false,legalComments:'eof'});
let code='/*! '+licenses.join('\n').replaceAll('*/','* /')+'*/\n'+result.outputFiles[0].text;
for(const [name,path] of [['sans','dejavu/DejaVuSans.ttf'],['cjk','droid/DroidSansFallbackFull.ttf']]){
 const bytes=zlibSync(await readFile('/usr/share/fonts/truetype/'+path),{level:9});
 code+='\nexport const '+name+'="'+Buffer.from(bytes).toString('base64')+'";\n';
}
await writeFile('assets/pdf-codecs.js',code);
