/** @fileoverview Batch edits are atomic, contextual and respect contact identities. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';

function circuit(){
 let d=LogicDocument.create();
 for(const [x,type] of [405,405,410,666,479].entries())d=d.addBlock({x,y:0,z:0},type);
 return d.updateBlock('n2',{active:true,locked:true,orientation:1}).connect('n1','n3').connect('n3','n5').setInitialText('n5','Keep me');
}
test('batch preview, type filter, reference conflict and undo preserve independent runtime and links',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  const original=circuit();await t.open(original);click('select-all');
  assert(!$('batch-tab').hidden);assert(!$('batch-panel').classList.contains('hidden'));
  assert.match($('batch-summary').textContent,/5 blocks/);assert.match($('batch-lock').options[0].textContent,/Mixed/);
  assert.match($('batch-active').options[0].textContent,/Mixed/);assert.match($('batch-count').textContent,/2 of 5/);
  assert($('batch-physical').hidden);assert($('batch-apply').disabled);
  const input=(key,v)=>{$('batch-'+key).value=v;event('batch-'+key,'input');};
  input('prefix','Line');input('start','0');input('active','on');input('lock','lock');
  assert.match($('batch-preview').textContent,/Line0/);assert(!$('batch-apply').disabled);
  $('batch-apply').click();await t.flush();
  const result=await t.project();
  assert.deepEqual(result.blocks.map(b=>b.label),['Line0','Line1','Line2','Line3','Line4']);
  assert(result.blocks.every(b=>b.locked));assert.deepEqual(result.blocks.map(b=>b.active),[true,true,false,false,false]);
  assert.deepEqual(result.connections,original.snapshot().connections);assert.deepEqual(result.texts,original.snapshot().texts);
  click('undo');assert.deepEqual(await t.project(),original.snapshot());
  click('redo');assert.deepEqual(await t.project(),result);click('undo');
  const scope=v=>{$('batch-type').value=v;event('batch-type','change');};
  scope('405');input('prefix','NOT');input('start','3');
  assert($('batch-apply').disabled);assert.match($('batch-preview').textContent,/NOT3/);
  event('batch-panel','submit');assert.deepEqual(await t.project(),original.snapshot());
  input('prefix','S');input('start','-1');assert($('batch-apply').disabled);
  input('start','1');input('active','off');input('lock','unlock');$('batch-apply').click();
  const pair=await t.project();
  assert.deepEqual(pair.blocks.map(b=>b.label),['S1','S2','','','']);
  assert(!pair.blocks.some(b=>b.locked||b.active));
  scope('666');assert($('batch-activation').hidden);assert.match($('batch-lock').options[0].textContent,/Unlocked/);
  scope('405');assert.match($('batch-active').options[0].textContent,/OFF/);
  input('active','on');$('batch-apply').click();scope('405');assert.match($('batch-active').options[0].textContent,/ON/);
  input('active','on');assert($('batch-apply').disabled);
  click('clear-selection');assert($('batch-tab').hidden);assert($('batch-panel').classList.contains('hidden'));
  click('select-all');document.querySelector('[data-inspector=links]').click();assert($('batch-panel').classList.contains('hidden'));
  click('batch-tab');assert(!$('batch-panel').classList.contains('hidden'));
 }finally{t.close();}
});

test('physical offsets move attached records, restrict Y and reject collisions and unsupported orientations',async()=>{
 const t=await appFixture({offline:false});
 try{
  const {click,$,event}=t;await t.open(circuit());click('select-all');await t.view('layer');
  const input=(key,v)=>{$('batch-'+key).value=v;event('batch-'+key,'input');};
  assert(!$('batch-physical').hidden);assert($('batch-y').disabled);
  assert.match($('batch-orientation').options[0].textContent,/Mixed/);
  $('batch-type').value='405';event('batch-type','change');
  input('x','1');assert($('batch-apply').disabled);
  input('x','-2');input('y','9');input('z','3');input('orientation','4');$('batch-apply').click();
  let saved=await t.project();assert.deepEqual(saved.blocks[0].position,{x:-2,y:0,z:3});assert.equal(saved.blocks[1].orientation,4);
  assert.deepEqual(saved.connections[0].controllers[0].position,saved.blocks[0].position);
  click('undo');await t.view('native');assert(!$('batch-y').disabled);
  input('y','3');$('batch-apply').click();saved=await t.project();
  assert(saved.blocks.every(b=>b.position.y===3));assert.equal(saved.texts[0].position.y,3);
  assert.equal(saved.blocks[1].orientation,1);click('undo');
  await t.view('timeline');assert($('batch-physical').hidden);assert($('batch-lock-field').hidden);
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},662).addBlock({x:1,y:0,z:0},662));
  await t.view('layer');click('select-all');assert.equal($('batch-orientation').options.length,25);
  input('orientation','23');$('batch-apply').click();assert((await t.project()).blocks.every(b=>b.orientation===23));
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},3000).addBlock({x:1,y:0,z:0},405));
  click('select-all');assert($('batch-orientation').disabled);
 }finally{t.close();}
});

test('connection search and pagination reach all targets and incoming contacts',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  const d=circuit().snapshot(),first=d.blocks[0];
  d.blocks=Array.from({length:503},(_,i)=>({...first,id:'n'+(i+1),position:{x:i,y:0,z:0}}));
  d.texts=[];d.nextId=10000;d.connections=[{id:'g1',target:first.position,controllers:d.blocks.slice(1,203).map((b,i)=>({id:'c'+i,position:b.position}))}];
  await t.open(new LogicDocument(d));assert.equal($('target').options.length,500);
  click('target-next');assert.equal($('target').options.length,3);click('target-prev');
  $('target-query').value='none';event('target-query','input');assert($('connect').disabled);
  $('target-query').value='sw503';event('target-query','input');assert.equal($('target').value,'n503');
  click('connect');await t.flush();assert.match($('edge-list').textContent,/SW1 → SW503/);
  const section=$('edge-list').querySelector('details');section.open=true;
  section.querySelector('[data-next]').click();assert.match(section.textContent,/SW203 → SW1/);
  assert.equal(section.querySelectorAll('.connection-row').length,2);
  $('ui-language').value='fr';event('ui-language','change');
  assert(section.open);assert.match(section.textContent,/201–202 sur 202/);
  assert.equal(section.querySelector('[data-prev]').getAttribute('aria-label'),'Liaisons précédentes');
  assert.equal(section.querySelectorAll('.connection-row').length,2);
  section.querySelector('[data-prev]').click();assert.equal(section.querySelectorAll('.connection-row').length,200);
  section.querySelector('[data-peer]').click();assert.equal($('inspector-reference').value,'SW2');
 }finally{t.close();}
});

test('switching from 3D only edits visible layer members and stale forms cannot edit an old selection',async()=>{
 const t=await appFixture({offline:false});
 try{
  const {click,$,event}=t;
  const doc=circuit().addBlock({x:1,y:2,z:0},405);
  await t.open(doc);await t.view('native');click('select-all');assert.equal($('selection-count').textContent,'6 selected');
  await t.view('layer');assert.equal($('selection-count').textContent,'5 selected');
  $('batch-prefix').value='Here';event('batch-prefix','input');$('batch-apply').click();
  const saved=await t.project();assert.equal(saved.blocks.at(-1).label,'');assert.equal(saved.blocks[0].label,'Here1');
  click('clear-selection');event('batch-panel','submit');assert.deepEqual(await t.project(),saved);
 }finally{t.close();}
});

test('saved fields filter, restore individually, follow views and retain remapped links and text',async()=>{
 const t=await appFixture({offline:false});
 try{
  const {click,$,event}=t;
  await t.open(circuit());const restore=key=>$('field-list').querySelector('[data-restore="'+key+'"]');
  const rename=v=>{$('inspector-reference').value=v;event('inspector-reference','change');};
  assert(!$('field-review').hidden);assert(!restore('label'));
  rename('Test');click('lock-symbols');
  assert.match($('field-summary').textContent,/2 changed/);
  $('field-query').value='test';event('field-query','input');
  assert.equal($('field-list').querySelectorAll('div:not([hidden])').length,1);
  restore('label').click();assert.equal($('inspector-reference').value,'SW1');
  assert(!$('field-empty').hidden);
  $('field-query').value='';event('field-query','input');
  restore('locked').click();assert.deepEqual(await t.project(),circuit().snapshot());
  click('undo');assert(restore('locked'));click('redo');
  await t.view('native');
  const fields=$('properties').elements;
  for(const [key,value] of Object.entries({x:8,y:4,z:6,orientation:3}))fields.namedItem(key).value=value;
  event('properties','submit');
  assert(restore('y'));await t.view('layer');assert(!restore('y'));
  assert(!restore('locked'));restore('x').click();restore('orientation').click();
  let data=await t.project();assert.deepEqual(data.blocks[0].position,{x:0,y:4,z:6});
  assert.equal(data.blocks[0].orientation,0);assert.deepEqual(data.connections[0].controllers[0].position,data.blocks[0].position);
  await t.view('schematic');assert(!restore('z'));
  click('clear-selection');assert($('field-review').hidden);
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},479));
  fields.namedItem('initial').value='<b>Text</b>';fields.namedItem('hasText').checked=true;event('properties','submit');
  assert(!$('field-list').querySelector('b'));restore('text').click();assert.equal((await t.project()).texts.length,0);
  click('undo');window.showSaveFilePicker=async()=>({createWritable:async()=>({write:async()=>{},close:async()=>{}})});
  click('save-project');await t.flush();assert(!restore('text'));
  fields.namedItem('hasText').checked=false;event('properties','submit');restore('text').click();
  assert.equal(fields.namedItem('initial').value,'<b>Text</b>');
 }finally{t.close();}
});

test('selection comparison handles new blocks, reused references, locked symbols and editable inputs',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;await t.open(circuit());
  const restore=key=>$('field-list').querySelector('[data-restore="'+key+'"]');
  const select=i=>$('block-list').children[i].click();
  const rename=v=>{$('inspector-reference').value=v;event('inspector-reference','change');};
  rename('A');select(1);click('lock-symbols');restore('locked').click();assert((await t.project()).blocks[1].locked);rename('SW1');select(0);restore('label').click();
  assert.match($('message').textContent,/already used/);assert.equal($('inspector-reference').value,'A');
  click('select-all');$('batch-active').value='on';event('batch-active','input');
  assert.match($('batch-preview').textContent,/Activation/);$('batch-apply').click();
  select(0);restore('active').click();assert.equal((await t.project()).blocks[0].active,false);
  click('auto-layout');select(0);
  if(!restore('layout'))select(2);
  assert(restore('layout'));click('lock-symbols');assert(restore('layout').disabled);
  click('lock-symbols');restore('layout').click();assert(!restore('layout'));
  click('new-tab');click('add');$('custom-type').value=479;event('add-custom','submit');
  assert.match($('field-summary').textContent,/New block/);
  $('properties').elements.namedItem('hasText').checked=true;event('properties','submit');assert.match($('field-list').textContent,/Empty text/);
 }finally{t.close();}
});
test('batch inspector retains a draft and type scope when changing languages',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  await t.open(circuit());click('select-all');$('batch-type').value='405';event('batch-type','change');
  $('batch-prefix').value='Line';event('batch-prefix','input');
  $('ui-language').value='fr';event('ui-language','change');
  assert.equal($('batch-prefix').value,'Line');assert.equal($('batch-type').value,'405');
  assert.match($('batch-apply').textContent,/Appliquer à 2/);assert.match($('batch-active').options[0].textContent,/Mixte/);
  assert.match($('batch-preview').textContent,/Line1/);
  $('batch-apply').click();await t.flush();assert.deepEqual((await t.project()).blocks.map(b=>b.label),['Line1','Line2','','','']);
 }finally{t.close();}
});
