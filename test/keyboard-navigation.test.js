/** @fileoverview Workspace traversal does not change selection or playback by itself. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('workspace keyboard traversal skips hidden panels and leaves custom bindings and dialogs alone',async()=>{
 const t=await appFixture(),{$,key,click}=t;
 try{
  const focused=()=>document.activeElement;
  const press=(k,options={})=>key(k,options,focused());
  const file=$('file-menu'),edit=$('edit-menu'),view=$('view-menu');
  const summary=m=>m.querySelector('summary');
  assert(press('F10').defaultPrevented);
  assert.equal(focused(),summary(file));
  press('ArrowLeft');assert.equal(focused(),summary(view));assert(!view.open);
  press('ArrowRight');press('ArrowDown');assert.equal(focused(),$('projects'));
  press('ArrowRight');assert(!file.open&&edit.open);assert.equal(focused(),edit.querySelector('button:not(:disabled)'));
  press('ArrowLeft');assert(file.open&&!edit.open);press('Escape');assert.equal(focused(),summary(file));
  press('F6');assert.equal(focused().dataset.library,'placed');
  press('Home');assert.equal(focused().dataset.library,'palette');
  press('End');assert.equal(focused().dataset.library,'selection');
  press('ArrowRight');assert.equal(focused().dataset.library,'palette');
  $('palette-search').focus();press('F6');assert.equal(focused().dataset.view,'schematic');
  press('ArrowLeft');assert.equal(focused().dataset.view,'native');
  press('F6');assert.equal(focused().id,'native-face');
  press('F6',{shiftKey:true});press('Home');assert.equal(focused().dataset.view,'schematic');
  await t.flush();
  press('F6');assert.equal(focused(),$('diagram'));
  press('F6');assert(focused().hasAttribute('data-inspector'));
  press('ArrowRight');assert.equal(focused().dataset.inspector,'links');
  press('F6');assert(focused().closest('.simulation-toolbar'));
  press('F6');assert.equal(focused(),summary(file));
  click('toggle-panels');press('F6');assert.equal(focused().dataset.view,'schematic');
  press('F6');press('F6');assert(focused().closest('.simulation-toolbar'));
  press('F6',{shiftKey:true});assert.equal(focused(),$('diagram'));
  focused().blur();press('F6',{shiftKey:true});assert(focused().closest('.simulation-toolbar'));
  click('toggle-panels');focused().blur();press('F6');assert.equal(focused(),summary(file));
  click('find-command');assert(!press('F6').defaultPrevented);assert.equal(focused(),$('finder-search'));
  click('finder-close');assert(!press('F6',{ctrlKey:true}).defaultPrevented);
  assert(!press('F10',{altKey:true}).defaultPrevented);
  assert(!press('F6',{isComposing:true}).defaultPrevented);
  assert(!key('ArrowDown',{},window).defaultPrevented);
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});

test('diagram traversal preserves selection until Enter and restores the exact port after context actions',async()=>{
 const t=await appFixture(),{$,key}=t;
 try{
  const panel=$('diagram'),focus=()=>document.activeElement;
  const blocks=()=>[...panel.querySelectorAll('[data-block-id][tabindex]')];
  const press=(k,options={})=>key(k,options,focus());
  panel.focus();press('ArrowDown');assert.equal(focus(),blocks()[0]);
  press('ArrowUp');assert.equal(focus(),blocks().at(-1));
  press('ArrowDown');press('ArrowDown');assert.equal(focus(),blocks()[1]);
  press('End');assert.equal(focus(),blocks().at(-1));press('Home');assert.equal(focus(),blocks()[0]);
  const chosen=blocks()[1],id=chosen.dataset.blockId;
  assert(!press('ArrowDown',{shiftKey:true}).defaultPrevented);
  chosen.focus();press('Enter');assert(panel.querySelector('[data-block-id="'+id+'"]').classList.contains('current'));
  const port=panel.querySelector('[data-block-id="'+id+'"] [data-port]');
  port.focus();press('F10',{shiftKey:true});assert(focus().closest('#native-context-menu'));
  press('Escape');assert.equal(focus(),port);
  press('ArrowUp');assert.equal(focus(),blocks()[0]);
  panel.focus();press('ArrowUp');assert.equal(focus(),blocks().at(-1));
  panel.replaceChildren();panel.focus();assert(!press('ArrowDown').defaultPrevented);
 }finally{t.close();}
});

test('keyboard traversal respects floating, closed and expanded 3D panels',async()=>{
 const t=await appFixture(),{$,click,key}=t;
 try{
  const focused=()=>document.activeElement;
  const press=(k,options={})=>key(k,options,focused());
  document.querySelector('[data-panel-hide=library]').click();
  press('F10');press('F6');assert.equal(focused().dataset.view,'schematic');
  press('ArrowRight');assert.equal(focused().getAttribute('aria-pressed'),'true');
  assert.equal(focused().dataset.view,'layer');
  press('End');assert.equal(focused().dataset.view,'native');
  click('native-expand');press('F10');assert.equal(focused().parentElement,$('native-options'));
  press('F6');assert.equal(focused().dataset.view,'native');
  press('F6');assert.equal(focused().id,'native-face');
  press('F6');assert(focused().closest('.simulation-toolbar'));
  click('native-palette-toggle');
  press('F6',{shiftKey:true});assert(focused().closest('.simulation-toolbar'));
  press('F6');assert.equal(focused().dataset.library,'palette');
  const logic=document.querySelector('[data-category=logic]');logic.focus();
  press('ArrowRight');assert.equal(focused().dataset.category,'outputs');
  assert.equal(logic.getAttribute('aria-pressed'),'false');
  click('native-expand');
  document.querySelector('[data-panel-float=inspector]').click();
  $('native-face').focus();press('F6');assert(focused().hasAttribute('data-inspector'));
  for(const item of document.querySelectorAll('[data-inspector]'))item.hidden=true;
  $('native-face').focus();press('F6');assert(focused().closest('.simulation-toolbar'));
  for(const item of $('edit-menu').querySelectorAll('button'))item.disabled=true;
  press('F10');press('ArrowDown');press('ArrowRight');
  assert.equal(focused(),$('edit-menu').querySelector('summary'));assert($('edit-menu').open);
  press('Escape');assert(!press('ArrowRight',{metaKey:true}).defaultPrevented);
 }finally{t.close();}
});
