/** @fileoverview Trace every native edge of the large memory fixture, including duplicates. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {LogicDocument,SmtplAdapter} from '../src/index.js';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {appFixture} from './support/app-fixture.mjs';
import {linkAtlas} from '../web/link-atlas.js';

test('all 7753 links can be visited in order with bounded markup and stable identities',async()=>{
 const doc=new SmtplAdapter(await loadDecoder()).read(new Uint8Array(await readFile('test/fixtures/starmadedock/1-bit-memory.smtpl')),'Memory');
 const edges=doc.getEdges(),atlas=linkAtlas(edges,new Map(doc.readOnly().blocks.map(b=>[b.id,b])));
 const ids=[];
 for(let i=0;i<edges.length;i+=8){
  const page=atlas.page(i,'all',null);
  const links=[...page.svg.matchAll(/data-wire="true" data-edge-id="([^"]+)"/g)];
  assert(links.length<=8);ids.push(...links.map(m=>m[1]));
 }
 assert.equal(ids.length,7753);assert.deepEqual(ids,edges.map(e=>e.id));
 const sample=edges.find(e=>e.controllerId&&e.targetId);
 assert.equal(atlas.page(0,'out',sample.controllerId).total,edges.filter(e=>e.controllerId===sample.controllerId).length);
 assert.equal(atlas.page(0,'in',sample.targetId).total,edges.filter(e=>e.targetId===sample.targetId).length);
});

test('sheet filter follows selection, handles orphan edges and gives access to every placed block',async()=>{
 const data=LogicDocument.create().addBlock({x:0,y:0,z:0},410).snapshot();
 data.blocks=Array.from({length:501},(_,i)=>({...data.blocks[0],id:'n'+(i+1),position:{x:i,y:0,z:0},label:i===0?'A&B <test>':'',active:i===1}));
 data.nextId=10000;
 data.connections=[{id:'a',target:{x:0,y:0,z:0},controllers:Array.from({length:301},(_,i)=>({id:'c'+i,position:{x:i+1,y:0,z:0}}))},
  {id:'b',target:{x:600,y:0,z:0},controllers:[{id:'ext',position:{x:601,y:0,z:0},colour:'#123456'}]}];
 const t=await appFixture(),{$,click,event}=t;
 try{
  event('placed-scroll','scroll');
  await t.open(new LogicDocument(data));
  const ext=data.connections[1].controllers[0];
  const plain=linkAtlas([{id:ext.id,controller:ext.position,target:data.connections[1].target,controllerId:null,targetId:null}],new Map());
  assert.match(plain.page(0,'all',null).svg,/EXT 601/);
  assert.equal($('links-page').max,'38');assert.equal($('link-sheets').hidden,false);
  assert.equal($('block-list').children.length,60);
  assert.match($('diagram').textContent,/A&B <test>/);
  assert.equal($('diagram').querySelectorAll('[data-wire]').length,8);
  click('links-next');assert.equal($('links-page').value,'2');click('links-prev');
  $('links-page').value='9999';event('links-page','change');
  assert.equal($('links-page').value,'38');assert.match($('diagram').textContent,/EXT 600/);
  assert.equal($('diagram').querySelector('[data-edge-id=ext]').getAttribute('stroke'),'#123456');
  event($('diagram').querySelector('[data-wire]'),'contextmenu');
  assert.doesNotMatch($('native-context-menu').textContent,/waypoint|segment/i);
  t.key('Escape');
  click('svg');await t.flush();
  assert.match(await t.downloads.at(-1).text(),/data-edge-id="ext"/);
  $('placed-scroll').scrollTop=50000;event('placed-scroll','scroll');event('placed-scroll','scroll');
  assert.equal($('block-list').lastChild.dataset.blockId,'n500');
  click('placed-next');assert.equal($('block-list').firstChild.dataset.blockId,'n501');
  $('block-list').firstChild.click();
  $('link-direction').value='out';event('link-direction','change');
  assert.match($('diagram').textContent,/No matching/);
  $('ui-language').value='fr';event('ui-language','change');
  assert.match($('diagram').textContent,/Aucune liaison correspondante/);
  assert.match($('diagram').textContent,/Contrôleur → Cible/);
  assert.equal($('link-direction').value,'out');
  assert.equal($('block-list').firstChild.dataset.blockId,'n501');
  $('ui-language').value='en';event('ui-language','change');
  assert.match($('diagram').textContent,/No matching/);
  click('placed-prev');$('block-list').children[1].click();
  assert.equal($('diagram').querySelectorAll('[data-wire]').length,1);
  $('block-list').children[1].click();
  click('clear-selection');assert.equal($('link-direction').value,'all');
  $('placed-scroll').scrollTop=64*200;event('placed-scroll','scroll');
  $('block-list').firstChild.click();assert.equal($('links-page').value,'24');
  event($('diagram').querySelector('[data-block-id=n1]'),'pointerdown',{button:0});
  $('link-direction').value='in';event('link-direction','change');assert.equal($('links-page').max,'38');
  await t.view('layer');assert($('link-sheets').hidden);
  await t.view('schematic');assert(!$('link-sheets').hidden);
  assert.deepEqual((await t.project()).connections,data.connections);
 }finally{t.close();}
});
