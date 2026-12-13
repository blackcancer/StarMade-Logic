/** @fileoverview Construction dossier data, escaping, revision and completeness checks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {LogicDocument,simulationDemo,exportConstructionDossier,writeProject,LogicSimulator} from '../src/index.js';

test('dossier hash covers the exact persisted authoring JSON',async()=>{
 const d=simulationDemo(),html=await exportConstructionDossier(d);
 const hash=createHash('sha256').update(writeProject(d),'utf8').digest('hex');
 assert.ok(html.includes(`data-snapshot-sha256="${hash}"`));assert.ok(html.includes('9 blocks / 7 directed links / 2 occupied Y layers'));
 assert.equal(html,await exportConstructionDossier(d));
 assert.equal((html.match(/class="sheet /g)||[]).length,8);
});
test('dossier includes exact placement, link IDs and resolved Display dependency',async()=>{
 const d=simulationDemo(),html=await exportConstructionDossier(d);
 for(const b of d.snapshot().blocks)assert.ok(html.includes(`<td>${b.id}</td>`));
 for(const edge of d.getEdges())assert.ok(html.includes(`<td>${edge.id}</td>`));
 assert.ok(html.includes('<td>n1</td><td>n2</td><td>n3</td>'));
 assert.ok(html.includes('Physical layer Y = 0'));assert.ok(html.includes('Physical layer Y = 3'));
 assert.ok(html.includes('NOT RUN'));assert.ok(!html.includes('<script'));assert.ok(!html.includes('<image'));
});
test('Display JSON literals preserve control bytes and isolated surrogates in readable form',async()=>{
 const text='Quote " & <script>alert(1)</script>\0\r\n\ud800';
 const d=LogicDocument.create().addBlock({x:0,y:0,z:0},479).setInitialText('n1',text);
 const html=await exportConstructionDossier(d);
 assert.ok(html.includes('\\u0000'));assert.ok(html.includes('\\r\\n'));assert.ok(html.includes('\\ud800'));
 assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('\0'));
});
test('metadata and orphan records are included without dropping their values',async()=>{
 const s=LogicDocument.create().snapshot();s.texts=[{position:{x:4,y:5,z:6},initial:'orphan note'}];
 s.filters=[{position:{x:4,y:5,z:6},entries:[{type:16,count:200}]}];s.production=[{position:{x:4,y:5,z:6},type:17}];
 s.productionLimits=[{position:{x:4,y:5,z:6},limit:800}];s.fillUpFilters=[{position:{x:4,y:5,z:6},entries:[]}];
 const html=await exportConstructionDossier(new LogicDocument(s));
 for(const key of ['filters','fillUpFilters','production','productionLimits'])assert.ok(html.includes(`<td>${key}</td>`));
 assert.ok(html.includes('W_ORPHAN_METADATA'));assert.ok(html.includes('orphan note'));assert.ok(html.includes('&quot;limit&quot;:800'));
});
test('empty and absent Display records remain distinct',async()=>{
 const d=LogicDocument.create().addBlock({x:0,y:0,z:0},479).addBlock({x:1,y:0,z:0},479).setInitialText('n2','');
 const html=await exportConstructionDossier(d);assert.ok(html.includes('NO RECORD'));assert.ok(html.includes('<td>&quot;&quot;</td>'));
});
test('all printed SVG patterns/markers have unique IDs',async()=>{
 const d=simulationDemo(),html=await exportConstructionDossier(d),ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);for(const ref of html.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(ref[1]));
 assert.ok(html.includes('fill="#ffffff"'));
});
test('runtime changes never enter the authoring dossier or its digest',async()=>{
 const d=simulationDemo(),before=await exportConstructionDossier(d),sim=new LogicSimulator(d);
 sim.send('n1',true);sim.advance();
 assert.equal(sim.state('n3').text,'Status: READY');
 assert.equal(await exportConstructionDossier(d),before);
});
test('dossier enforces size and timestamp checks before producing a partial document',async()=>{
 await assert.rejects(()=>exportConstructionDossier(null));
 const d=simulationDemo();await assert.rejects(()=>exportConstructionDossier(d,{generatedAt:'yesterday'}));
 const html=await exportConstructionDossier(d,{generatedAt:'2026-09-23T22:00:00.000Z'});assert.ok(html.includes('2026-09-23T22:00:00.000Z'));
 const data=LogicDocument.create().snapshot();data.blocks=Array.from({length:1001},(_,i)=>({id:'b'+i,position:{x:i,y:0,z:0},type:405,hp:127,orientation:0,extra:0,active:false,label:'',layout:{x:0,y:0}}));
 await assert.rejects(()=>exportConstructionDossier(new LogicDocument(data)),{code:'E_LIMIT'});
});
test('dossier preserves external links, negative layers, diagnostics and supplied initial textures',async()=>{
 const data=LogicDocument.create().addBlock({x:0,y:0,z:0},8191).snapshot();
 data.blocks[0].position.y=-1;
 data.connections=[{id:'incoming',target:{x:0,y:-1,z:0},controllers:[{id:'e-in',position:{x:20,y:0,z:0}}]},
 {id:'outgoing',target:{x:20,y:0,z:0},controllers:[{id:'e-out',position:{x:0,y:-1,z:0}}]}];
 const png='data:image/png;base64,AA==',seen=[];
 const html=await exportConstructionDossier(new LogicDocument(data),{appearance:(block,active)=>{seen.push(active);return {name:'Native block',textureId:123,image:png};}});
 assert.deepEqual(seen,[false]);assert.match(html,/layer-m1-layer-grid/);assert.match(html,/<td>EXTERNAL<\/td>/);
 for(const diagnostic of ['W_EXTERNAL_LINK','E_EXTERNAL_SIGNAL','W_PASSIVE_BLOCK'])assert(html.includes(diagnostic));
 assert(html.includes(png));assert(html.includes("img-src data:"));
});
test('optional diagnostic references render as empty cells when explicitly undefined',async()=>{
 class OptionalReferenceDocument extends LogicDocument {
  diagnostics(){return [{code:'W_TEST',message:'Optional reference',recordId:undefined}];}
 }
 const html=await exportConstructionDossier(new OptionalReferenceDocument(LogicDocument.create().snapshot()));
 assert.match(html,/<td>W_TEST<\/td><td><\/td><td>Optional reference<\/td>/);
});
