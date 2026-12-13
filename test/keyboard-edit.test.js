/** @fileoverview Keyboard edits use document history and respect physical and logical boundaries. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';

function sample(){
 let doc=LogicDocument.create('Keyboard');
 for(const x of [0,2,4])doc=doc.addBlock({x,y:0,z:0},405);
 return doc.connect('n1','n2');
}
function disconnected(doc){
 const connected=doc.connect('n2','n3');
 // StarMade retains the empty target record after removing its last controller.
 return connected.disconnect(connected.getEdges().find(e=>e.controllerId==='n2').id);
}
const active=()=>document.activeElement;
const block=id=>document.querySelector('#diagram [data-block-id="'+id+'"]');
const list=id=>document.querySelector('#block-list [data-block-id="'+id+'"]');
test('C starts at the focused block, previews the target, restores input focus and cancels without writing',async()=>{
 const t=await appFixture(),{$,key}=t;
 try{
  await t.open(sample());
  const press=(k,options={})=>key(k,options,active());
  const preview=()=>$('diagram').querySelector('[data-keyboard-wire]');
  block('n2').focus();press('c');assert(block('n2').classList.contains('wire-source'));
  press('ArrowDown');assert.equal(active(),block('n3'));
  assert(preview());assert.match($('message').textContent,/→/);
  press('Escape');assert(!preview());assert.deepEqual(await t.project(),sample().snapshot());
  block('n2').focus();press('c');block('n3').querySelector('[data-port=input]').focus();
  assert(preview());press('Enter');await t.flush();
  assert.equal(active(),block('n3').querySelector('[data-port=input]'));
  assert(!preview());assert.deepEqual(await t.project(),sample().connect('n2','n3').snapshot());
  block('n2').focus();press('c',{shiftKey:true});block('n3').focus();assert(preview());
  press('Enter');await t.flush();assert.equal(active(),block('n3'));
  assert.deepEqual(await t.project(),disconnected(sample()).snapshot());
  block('n2').querySelector('[data-port=output]').focus();press('Enter');
  block('n3').focus();assert(preview());$('search').focus();assert(!preview());press('Escape');
  await t.view('layer');block('n2').focus();press('c');block('n3').focus();press('Enter');await t.flush();
  assert.deepEqual(await t.project(),disconnected(sample()).connect('n2','n3').snapshot());
 }finally{t.close();}
});

test('keyboard nudges honour grid, locks, active layer, collisions, native height and multiple selection',async()=>{
 const t=await appFixture(),{$,key,click}=t;
 try{
  const doc=sample();await t.open(doc);
  const move=(k,flags={ctrlKey:true})=>key(k,flags,active());
  $('snap-step').value='5';block('n1').focus();
  assert(move('ArrowRight').defaultPrevented);await t.flush();assert.equal(active(),block('n1'));
  const changed=await t.project();assert.equal(changed.blocks[0].layout.x,doc.block('n1').layout.x+5);
  assert.deepEqual(changed.blocks[0].position,doc.block('n1').position);
  click('undo');click('lock-symbols');block('n1').focus();move('ArrowDown');assert.match($('message').textContent,/locked/);
  click('undo');$('snap-step').value='0';block('n1').focus();move('ArrowUp',{metaKey:true});
  assert.equal((await t.project()).blocks[0].layout.y,doc.block('n1').layout.y-1);
  click('undo');await t.view('layer');$('diagram').focus();
  assert(!move('PageUp',{shiftKey:true}).defaultPrevented);
  move('ArrowRight');move('ArrowRight');assert.match($('message').textContent,/occupied/);
  assert.deepEqual((await t.project()).blocks[0].position,{x:1,y:0,z:0});
  $('diagram').focus();move('ArrowLeft');move('ArrowDown');move('ArrowUp');
  assert.deepEqual(await t.project(),doc.snapshot());
  click('select-all');$('diagram').focus();move('ArrowUp');
  assert((await t.project()).blocks.every(b=>b.position.z===-1));click('undo');
  await t.view('native');const canvas=document.createElement('canvas');canvas.tabIndex=0;$('native-viewport').append(canvas);canvas.focus();
  assert(move('PageUp',{shiftKey:true}).defaultPrevented);assert((await t.project()).blocks.every(b=>b.position.y===1));
  canvas.focus();move('PageDown',{shiftKey:true});assert.deepEqual(await t.project(),doc.snapshot());
  canvas.focus();move('ArrowDown');assert((await t.project()).blocks.every(b=>b.position.z===1));
  click('clear-selection');canvas.focus();assert(!move('ArrowRight').defaultPrevented);
  await t.view('timeline');$('diagram').focus();assert(!move('ArrowDown').defaultPrevented);
  $('search').focus();assert(!move('ArrowUp').defaultPrevented);
 }finally{t.close();}
});

test('placed list supports directed wiring across levels and restores focus after redraw',async()=>{
 const t=await appFixture(),{key}=t;
 try{
  const doc=sample().moveBlock('n3',{x:4,y:2,z:0});await t.open(doc);await t.view('native');
  document.querySelector('[data-library=placed]').click();
  list('n2').focus();key('c',{},active());
  assert(!key('x',{},active()).defaultPrevented);
  assert(!key('Enter',{},t.$('block-list')).defaultPrevented);
  list('n3').focus();key('Enter',{},active());
  assert.equal(active(),list('n3'));assert.deepEqual(await t.project(),doc.connect('n2','n3').snapshot());
  list('n2').focus();key('c',{shiftKey:true},active());list('n3').focus();key(' ',{},active());
  assert.deepEqual(await t.project(),disconnected(doc).snapshot());
  list('n2').focus();assert(!key('Enter',{},active()).defaultPrevented);
 }finally{t.close();}
});

test('routing workers keep keyboard focus and unavailable targets never draw a dangling preview',async()=>{
 const t=await appFixture(),{$,key}=t;
 try{
  const {keepBlockFocus,previewKeyboardWire,keyboardDelta}=await import('../web/keyboard-edit.js');
  const panel=$('diagram');
  const start=block('n1');
  assert.match(start.querySelector('[data-port=input]').getAttribute('aria-label'),/SPD1/);
  start.focus();key('ArrowRight',{ctrlKey:true},start);await t.flush();
  assert.equal(active(),block('n1'));assert(!panel.hasAttribute('aria-busy'));
  assert.equal(keyboardDelta({key:'Unidentified',ctrlKey:true},'layer',1),undefined);
  assert.equal(keyboardDelta({key:'ArrowUp',altKey:true},'layer',1),undefined);
  assert.equal(keyboardDelta({key:'PageUp',shiftKey:true,metaKey:true},'native',1),undefined);
  assert.equal(keyboardDelta({key:'PageDown',shiftKey:true,ctrlKey:true},'native',1),undefined);
  const target=block('n2');
  previewKeyboardWire(panel,'missing',target);
  previewKeyboardWire(panel,'n1',panel.ownerDocument.createElement('div'));
  assert.equal(keyboardDelta({key:'ArrowUp',shiftKey:true},'native',1),undefined);
  assert.equal(keyboardDelta({key:'PageDown',shiftKey:true},'layer',1),undefined);
  target.ownerSVGElement.getScreenCTM=()=>null;
  previewKeyboardWire(panel,'n1',target);
  assert(!panel.querySelector('[data-keyboard-wire]'));
  const current=block('n1');current.focus();
  keepBlockFocus(panel,()=>current.remove());assert.equal(active(),panel);
  block('n2').focus();key('c',{},active());panel.focus();
  block('n3').querySelector('[data-port=output]').focus();assert(!panel.querySelector('[data-keyboard-wire]'));
  key('Escape');panel.focus();key('c',{},panel);assert(block('n2').classList.contains('wire-source'));
 }finally{t.close();}
});
