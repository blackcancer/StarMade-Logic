/**
 * @fileoverview
 * Bundle the actual workbench and worker into a self-contained offline edition.
 *
 * TypeScript is used only at build time to transform ES module syntax into local
 * factories. No dependency is fetched, no evaluation of user input occurs, and
 * the resulting app makes no HTTP requests. Native libraries are included; the user supplies game assets through the folder picker.
 *
 * @author Blackcancer <init-sys-rev@hotmail.com>
 * @version 0.1.0-alpha.4
 * @module build-offline
 */
'use strict';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const require=createRequire(import.meta.url);
let ts;
try {ts=require('typescript');}catch(error){throw new Error('Offline rebuilding requires the pinned TypeScript devDependency. Run npm install first.',{cause:error});}
const root=fileURLToPath(new URL('../',import.meta.url));

/** @param {string} entry Root module path. @returns {Promise<string>} Self-contained module factory program. */
async function bundle(entry) {
  const modules=new Map();
  /** @param {string} id Normalized project-local module. @returns {Promise<void>} */
  async function visit(id) {
    if(modules.has(id))return;
    if(!/^(web|src|assets)\/[a-zA-Z0-9_/-]+\.js$/.test(id))throw new Error(`Unsupported offline dependency: ${id}`);
    const source=await readFile(path.join(root,id),'utf8');modules.set(id,'');
    const tree=ts.createSourceFile(id,source,ts.ScriptTarget.ES2023,true,ts.ScriptKind.JS);
    function inspect(node){if((ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword)||(ts.isMetaProperty(node)&&node.keywordToken===ts.SyntaxKind.ImportKeyword))throw new Error(`Dynamic module loading is not supported: ${id}`);ts.forEachChild(node,inspect);}
    inspect(tree);
    for(const statement of tree.statements) {
      if((ts.isImportDeclaration(statement)||ts.isExportDeclaration(statement)) && statement.moduleSpecifier) {
        const spec=statement.moduleSpecifier.text;
        const target=spec.startsWith('/') ? spec.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(id),spec));
        await visit(target);
      }
    }
    const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2023,module:ts.ModuleKind.CommonJS,removeComments:false},fileName:id}).outputText;
    modules.set(id,compiled);
  }
  await visit(entry);
  const factories=[...modules].map(([id,code])=>`${JSON.stringify(id)}:function(module,exports,require){\n${code}\n}`).join(',\n');
  return `(function(){'use strict';\nconst factories={${factories}};const cache=Object.create(null);\n`
    + `function normalize(s){const out=[];for(const p of s.split('/')){if(p==='..')out.pop();else if(p&&p!=='.')out.push(p);}return out.join('/');}\n`
    + `function load(id){if(cache[id])return cache[id].exports;const factory=factories[id];if(!factory)throw new Error('Missing bundled module '+id);const module={exports:{}};cache[id]=module;factory(module,module.exports,s=>load(normalize(s.startsWith('/')?s:id.slice(0,id.lastIndexOf('/')+1)+s)));return module.exports;}\n`
    + `load(${JSON.stringify(entry)});})();`;
}
const worker=await bundle('web/simulation-worker.js');
const importWorker=await bundle('web/import-worker.js');
const schematicWorker=await bundle('web/schematic-worker.js');
const vectorWorker=await bundle('web/vector-worker.js');
const app=await bundle('web/app.js');
const css=await readFile(path.join(root,'web/style.css'),'utf8');
let html=await readFile(path.join(root,'web/index.html'),'utf8');
const favicon=await readFile(path.join(root,'web/favicon.svg'),'base64');
html=html.replace('href="/web/favicon.svg"','href="data:image/svg+xml;base64,'+favicon+'"');
const styleTag='<link href="/web/style.css" rel="stylesheet"/>';
const appTag='<script src="/web/app.js" type="module"></script>';
if(!html.includes(styleTag)||!html.includes(appTag))throw new Error('Offline shell no longer matches the web entry points.');
html=html.replace(styleTag,()=>`<style>${css}</style>`).replace(appTag,'');
const native=await readFile(path.join(root,'web/native/bundle.js'),'utf8');
const decoder=await readFile(path.join(root,'web/native/decoder.js'),'utf8');
const manual={};
for(const file of await readdir(path.join(root,'web/manual'))){
 const svg=await readFile(path.join(root,'web/manual',file),'utf8');
 manual[path.basename(file,'.svg')]=svg.match(/href="(data:image\/webp;base64,[^"]+)"/)[1];
}
const bootstrap=`globalThis.STARMADE_LOGIC_HOST=Object.freeze({offline:true,vectorWorkerUrl:URL.createObjectURL(new Blob([${JSON.stringify(vectorWorker).replaceAll('<','\\u003c')}],{type:'text/javascript'})),manual:${JSON.stringify(manual)},importWorkerUrl:URL.createObjectURL(new Blob([${JSON.stringify(importWorker).replaceAll('<','\\u003c')}],{type:'text/javascript'})),schematicWorkerUrl:URL.createObjectURL(new Blob([${JSON.stringify(schematicWorker).replaceAll('<','\\u003c')}],{type:'text/javascript'})),workerType:'classic',workerUrl:URL.createObjectURL(new Blob([${JSON.stringify(worker).replaceAll('<','\\u003c')}],{type:'text/javascript'}))});\n`;
html=html.replace('</body>',()=>`<script>${(native+'\n'+decoder+'\n'+bootstrap+app).replace(/<\/script/gi,'<\\/script')}</script>\n</body>`);
const out=path.join(root,'offline');await mkdir(out,{recursive:true});
await writeFile(path.join(out,'StarMade-Logic.html'),html);
console.log(`Offline edition built (${Buffer.byteLength(html)} bytes). Runtime code embedded; no CDN or SDK substitute. Native assets require an explicit local game selection.`);
