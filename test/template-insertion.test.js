/** @fileoverview Cross-document template insertion is atomic and never joins unrelated endpoints. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,insertTemplate} from '../src/index.js';
import {blockReference} from '../src/visual/BlockReference.js';
import {appFixture} from './support/app-fixture.mjs';

const origin={x:0,y:0,z:0};
const sample=()=>LogicDocument.create().addBlock(origin,405).addBlock({...origin,x:1},479)
 .connect('n1','n2').connect('n2','n1').setInitialText('n2','Visible text').updateBlock('n1',{label:'Trigger'});

test('insert keeps metadata, native direction and original circuit identities',()=>{
 const source=sample(),delta={x:7,y:-2,z:5};
 const result=insertTemplate(source,source,delta);
 const snapshot=result.document.snapshot();
 assert.equal(snapshot.blocks.length,4);
 assert.equal(new Set(snapshot.blocks.map(blockReference)).size,4);
 assert.equal(result.document.initialText(result.ids[1]),'Visible text');
 assert.deepEqual(result.document.block(result.ids[0]).position,delta);
 assert.deepEqual(result.document.getEdges().slice(2).map(e=>[e.controllerId,e.targetId]),[result.ids,[...result.ids].reverse()]);
 assert.throws(()=>insertTemplate(source,source,origin),/occupied/);
 assert.equal(source.blockCount,2);
 assert.throws(()=>insertTemplate(source,LogicDocument.create(),origin),/no blocks/);
 const legacy=source.snapshot();legacy.nextId=1;legacy.blocks[1].label='n2';
 const result2=insertTemplate(new LogicDocument(legacy),new LogicDocument(legacy),delta);
 assert.equal(result2.document.block(result2.ids[1]).label,'');
 const data=source.snapshot();
 data.connections[0].controllers.push({id:'outside',position:{x:-7,y:2,z:-5}});
 const external=new LogicDocument(data);
 assert.throws(()=>insertTemplate(source,external,delta),/occupied/);
 const independent=insertTemplate(LogicDocument.create(),external,delta);
 assert.equal(independent.document.getEdges().filter(e=>!e.controllerId).length,1);
});

test('preview insert reports a collision then adds as one undoable command',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  await t.open(sample());
  globalThis.fetch=async()=>({ok:true,json:async()=>sample().snapshot()});
  Object.defineProperty($('preview-file'),'files',{value:[{size:5,name:'sample.smtpl',arrayBuffer:async()=>new ArrayBuffer(5)}]});
  event('preview-file','change');await t.flush();
  assert(!$('preview-insert').disabled);
  $('insert-x').value='0';event('insert-x','input');
  assert($('preview-insert').disabled);assert.match($('insert-note').textContent,/occupied/);
  $('insert-x').value='8';event('insert-x','input');
  click('new');click('preview-insert');assert.match($('insert-note').textContent,/changed/);
  click('preview-close');await t.open(sample());event('preview-file','change');await t.flush();
  click('preview-insert');await t.flush();
  assert.equal($('block-count').textContent,'4');
  assert.equal($('selection-count').textContent,'2 selected');
  click('undo');assert.deepEqual((await t.project()).blocks,sample().snapshot().blocks);
 }finally{t.close();}
});

test('selection transfer keeps complete frames, owned texts and internal directed links only',async()=>{
 const {extractSelection,defineGroup}=await import('../src/commands/CircuitEdits.js');
 const source=defineGroup(sample().addBlock({x:3,y:0,z:0},410).connect('n1','n7'),['n1','n2'],{name:'Pair',colour:'#112233',note:'Note',collapsed:false});
 const result=extractSelection(source,['n2','n1']);
 assert.equal(result.boundary,1);
 assert.equal(result.document.initialText('n2'),'Visible text');
 assert.equal(result.document.getEdges().length,2);
 assert.equal(result.document.readOnly().groups[0].name,'Pair');
 const one=extractSelection(source,['n1']);
 assert.equal(one.document.readOnly().groups,undefined);
 assert.equal(one.document.readOnly().texts.length,0);
 assert.equal(one.document.getEdges().length,0);
 assert.throws(()=>extractSelection(source,[]),/Select/);
});

test('clipboard placement between tabs supports keyboard, drag, exact Y collision checks and cancellation',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  await t.open(sample());assert($('paste-selection').disabled);
  key('c',{ctrlKey:true},$('inspector-reference'));assert($('paste-selection').disabled);
  key('a',{ctrlKey:true});key('c',{ctrlKey:true});assert(!$('paste-selection').disabled);
  click('new-tab');key('v',{ctrlKey:true});
  assert($('preview-dialog').open);assert($('preview-open').hidden);
  assert.equal($('placement-map').querySelectorAll('[data-incoming]').length,1);
  assert.equal($('placement-map').querySelector('[data-incoming]').getAttribute('d').split('M').length-1,2);
  key('ArrowDown',{},$('placement-map'));assert.equal($('insert-z').value,'1');
  key('ArrowUp',{},$('placement-map'));key('ArrowRight',{},$('placement-map'));key('ArrowLeft',{},$('placement-map'));key('a',{},$('placement-map'));
  click('preview-insert');await t.flush();
  assert.equal($('block-count').textContent,'2');assert.equal((await t.project()).texts.length,1);
  click('undo');assert.equal($('block-count').textContent,'0');click('close-tab');
  assert.equal($('block-count').textContent,'2');
  key('v',{metaKey:true});const map=$('placement-map');
  const pointer=(type,x,z,id=9,button=0)=>event(map,type,{pointerId:id,button,clientX:x,clientY:z});
  pointer('pointermove',1,1);pointer('pointerup',1,1);pointer('pointerdown',3,0,9,2);
  pointer('pointerdown',3,0);pointer('pointermove',3,0);pointer('pointermove',0,0,8);pointer('pointerup',0,0,8);
  assert.equal($('insert-x').value,'3');
  pointer('pointermove',0,0);assert($('preview-insert').disabled);
  map.releasePointerCapture(9);pointer('pointercancel',0,0);assert.equal($('insert-x').value,'3');
  pointer('pointerdown',3,0);pointer('pointermove',0,0);pointer('pointerup',0,0);
  assert($('preview-insert').disabled);assert.equal(map.querySelectorAll('[data-conflict]').length,2);
  $('insert-y').value='1';event('insert-y','input');assert(!$('preview-insert').disabled);
  assert.equal(map.querySelectorAll('[data-conflict]').length,0);
  $('insert-y').value='';event('insert-y','input');assert($('preview-insert').disabled);
  assert(!map.innerHTML.includes('NaN'));$('insert-y').value='1';event('insert-y','input');
  click('placement-toggle');assert(map.hidden);click('placement-toggle');assert(!map.hidden);
  click('preview-close');assert.equal($('block-count').textContent,'2');
  click('clear-selection');assert($('copy-selection').disabled);
  await t.view('layer');
  const menu=name=>[...$('native-context-menu').children].find(b=>b.textContent===name).click();
  event($('diagram').querySelector('[data-block-id=n1]'),'contextmenu');menu('Copy selection');
  event('diagram','contextmenu');menu('Paste subcircuit…');
  $('insert-y').value='2';event('insert-y','input');click('preview-insert');await t.flush();
  assert.equal($('layer-select').value,'2');assert.equal($('selection-count').textContent,'1 selected');
  click('new-tab');
  const {writeProject}=await import('../src/index.js');
  Object.defineProperty($('circuit-file'),'files',{value:[{size:10,name:'empty',text:async()=>writeProject(LogicDocument.create())}]});
  event('circuit-file','change');await t.flush();
  assert($('preview-insert').disabled);assert.equal(map.firstElementChild.getAttribute('viewBox'),'0 0 6 6');
 }finally{t.close();}
});

test('saved parts can be categorised and inserted independently of the project and clipboard',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  await t.open(sample());click('select-all');click('project-home');click('save-part');
  assert.match($('revision-summary').textContent,/Name/);
  $('snapshot-title').value='My pair';click('save-part');
  const part=()=>$('project-records').querySelector('[data-kind=part]');
  assert.match(part().textContent,/2 blocks · 2 links/);
  part().querySelector('[data-favourite]').click();
  click('projects-close');click('new-tab');click('project-home');assert($('save-part').disabled);
  $('project-kind').value='part';event('project-kind','change');
  assert.equal(part().querySelector('[data-favourite]').getAttribute('aria-pressed'),'true');
  part().querySelector('[data-insert-part]').click();assert(!$('projects-dialog').open);
  click('preview-insert');await t.flush();assert.equal($('block-count').textContent,'2');
  assert.equal((await t.project()).texts.length,1);
 }finally{t.close();}
});
