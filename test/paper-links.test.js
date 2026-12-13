/** @fileoverview Paper wiring sheets must preserve every stored directed pair. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,SmtplAdapter} from '../src/index.js';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {readFile} from 'node:fs/promises';
import {appFixture} from './support/app-fixture.mjs';
import {drawingSheets} from '../web/drawing.js';
import {wiringPages} from '../web/paper-links.js';

function circuit(){
 const data=LogicDocument.create('Panel').addBlock({x:1,y:0,z:0},405).addBlock({x:2,y:1,z:0},409).snapshot();
 const [a,b]=data.blocks;
 a.label=b.label='Same <ref>';
 const ext={x:-3,y:7,z:4};
 data.connections=[
  {id:'g1',target:b.position,controllers:Array.from({length:300},(_,i)=>({id:'c'+i,position:a.position,colour:'#dba045'}))},
  {id:'g2',target:a.position,controllers:[{id:'rev',position:b.position},{id:'ext',position:ext}]},
  {id:'g3',target:ext,controllers:[{id:'out',position:a.position}]}
 ];
 return new LogicDocument(data);
}
test('paper details retain duplicate, reverse and external links on separate rows with physical sheet references',async()=>{
 const t=await appFixture();
 try{
  const doc=circuit(),expected=doc.getEdges();
  const pages=drawingSheets(doc,{paper:'A4',orientation:'portrait',layers:true,links:true});
  const all=pages.flatMap(p=>[...p.querySelectorAll('[data-wire]')]);
  assert.deepEqual(all.map(w=>[w.dataset.edgeId,w.dataset.controllerId,w.dataset.targetId]),expected.map(e=>[e.id,e.controllerId??'',e.targetId??'']));
  const sheet=pages[1],last=pages.findLast(p=>p.querySelector('[data-wire]'));
  assert.equal(sheet.querySelectorAll('[data-wire-arrow]').length,sheet.querySelectorAll('[data-wire]').length);
  assert.match(sheet.textContent,/Same <ref>/);assert(!sheet.querySelector('ref'));
  assert.match(last.textContent,/EXT/);assert.match(last.textContent,/-3, 7, 4/);
  const a=pages.findIndex(p=>p.querySelector('[data-physical=n1]'))+1;
  assert.equal(sheet.querySelector('[data-endpoint=controller] text:nth-of-type(2)').textContent,'1, 0, 0  / S'+a);
  assert.equal(sheet.querySelector('[data-endpoint=target] text:nth-of-type(2)').textContent,'2, 1, 0  / S'+(a+1));
  assert.match(pages[0].textContent,/S2/);
  assert.equal(sheet.querySelectorAll('[data-schematic-symbol]').length,2*sheet.querySelectorAll('[data-wire]').length);
  assert.equal(pages.flatMap(p=>[...p.querySelectorAll('[data-link-row]')]).length,303);
  const mono=drawingSheets(doc,{paper:'A3',orientation:'landscape',mono:true});
  assert(mono.length<a-2);assert.equal(mono[1].querySelector('[data-wire]').getAttribute('stroke'),'rgb(35,35,35)');
  assert.doesNotMatch(mono[1].textContent,/S[0-9]+\b/);
 }finally{t.close();}
});
test('memory atlas paginates all 7753 edge identities in stable order at each format',async()=>{
 const doc=new SmtplAdapter(await loadDecoder()).read(new Uint8Array(await readFile('test/fixtures/starmadedock/1-bit-memory.smtpl')),'Memory');
 const edges=doc.getEdges();
 for(const [w,h] of [[2100,2970],[2970,2100],[4200,2970],[5940,4200],[8410,5940]]){
  const pages=wiringPages(edges,w,h);
  assert.deepEqual(pages.flatMap(p=>p.edges.map(e=>e.id)),edges.map(e=>e.id));
  assert(pages.every(p=>p.edges.length>0&&p.edges.length<=p.rows*p.cols));
 }
});
test('jump to last wiring page, export individual SVG and return to first sheet',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  await t.open(circuit());click('drawing');
  assert(!$('drawing-jump').hidden);
  $('drawing-jump').value='9999';event('drawing-jump','change');assert($('drawing-next').disabled);
  $('drawing-jump').value='2';event('drawing-jump','change');
  click('drawing-svg');assert.match(await t.downloads.at(-1).text(),/data-edge-id="c0"/);
  $('drawing-jump').value='';event('drawing-jump','change');assert($('drawing-prev').disabled);
  click('drawing-close');assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});
test('a project past the fixed SVG budget opens a paginated drawing and locates the last stored edge',async()=>{
 const t=await appFixture();
 try{
  const data=circuit().snapshot();
  const group=data.connections[0];
  for(let i=300;i<20001;i++)group.controllers.push({id:'c'+i,position:data.blocks[0].position});
  const pages=drawingSheets(new LogicDocument(data),{paper:'A4',orientation:'landscape'});
  assert.match(pages[0].textContent,/20004/);
  assert.match(pages.at(-1).textContent,/out/);
  assert.equal(pages.at(-1).querySelectorAll('[data-wire]').length,20004%27);
 }finally{t.close();}
});

test('large plan includes exact adaptive network geometry with explicit page numbers and an opt-out',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const {network}=await import('../web/network.js');
  const doc=circuit(),data=doc.snapshot();
  data.annotations=[{block:'n1',text:'Input & clock',point:{x:-300,y:-50}}];
  const project=new LogicDocument(data);
  const routes=network({document:project,edges:project.getEdges(),byId:new Map(data.blocks.map(b=>[b.id,b]))},true);
  const expected=new DOMParser().parseFromString(routes.svg('all'),'image/svg+xml');
  const options={paper:'A3',orientation:'landscape',overview:true,layers:true};
  const pages=drawingSheets(project,options);
  const i=wiringPages(project.getEdges(),4200,2970).length+1;
  const overview=pages[i].querySelector('[data-routing-detail="adaptive"]');
  assert(overview);
  const paths=svg=>Array.from(svg.querySelectorAll('[data-wire]'),n=>[n.dataset.edgeId,n.getAttribute('d')]);
  assert.deepEqual(paths(overview),paths(expected));
  assert.equal(overview.querySelectorAll('[data-wire-arrow]').length,303);
  assert.match(overview.textContent,/Input & clock/);
  assert.equal(overview.getAttribute('viewBox'),expected.documentElement.getAttribute('viewBox'));
  const entry=[...pages[0].querySelectorAll('text')].find(n=>n.textContent==='Network overview');
  assert.equal(entry.nextElementSibling.textContent,'S'+(i+1));
  assert.equal(pages[1].querySelector('[data-endpoint=controller] text:nth-of-type(2)').textContent,'1, 0, 0  / S'+(i+2));
  click('drawing');assert($('drawing-overview').parentElement.hidden);click('drawing-close');
  await t.open(project);click('drawing');
  assert(!$('drawing-overview').parentElement.hidden);assert($('drawing-overview').checked);
  const count=Number($('drawing-jump').max);
  $('drawing-overview').click();assert.equal(Number($('drawing-jump').max),count-1);
  click('drawing-defaults');click('drawing-close');click('drawing');assert(!$('drawing-overview').checked);
  $('drawing-overview').click();$('drawing-layers').click();$('drawing-bom').click();
  $('drawing-jump').value=$('drawing-jump').max;event('drawing-jump','change');
  click('drawing-svg');assert.match(await t.downloads.at(-1).text(),/data-routing-detail="adaptive"/);
  click('drawing-close');
 }finally{t.close();}
});
