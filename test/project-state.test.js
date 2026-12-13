/** @fileoverview Distinguish disk, local recovery and template generation per tab. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('local recovery status follows writes, failures, deletion and undo independently from native exports',async()=>{
 const t=await appFixture({offline:false}),{$,event,click,flush}=t;
 try{
  const local=()=>$('local-state').textContent,native=()=>$('template-state').textContent;
  assert.equal(local()+native(),'');
  click('remove');assert.equal(local(),'Saving locally');
  event(window,'pagehide');assert.equal(local(),'Saved locally');
  globalThis.fetch=async()=>({ok:true,blob:async()=>new Blob(['Template'])});
  click('save-template');await flush();assert.equal(native(),'SMTPL generated');
  assert.match($('dirty').textContent,/Modified/);
  click('new-tab');assert.equal(local()+native(),'');
  click('close-tab');assert.equal(native(),'SMTPL generated');assert.equal(local(),'Saved locally');
  window.confirm=()=>true;click('projects');$('project-records').querySelector('[data-delete]').click();click('projects-close');
  assert.equal(local(),'');
  click('select-all');click('remove');assert.equal(native(),'SMTPL outdated');
  click('undo');assert.equal(native(),'SMTPL generated');
  Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('quota');}});
  event(window,'pagehide');assert.equal(local(),'Local save failed');
  click('undo');assert.equal(local(),'');assert.equal(native(),'SMTPL outdated');
 }finally{t.close();}
});

test('server reply stays with the exporting revision when another tab becomes active',async()=>{
 const t=await appFixture({offline:false}),{$,click,event,flush}=t;
 try{
  let resolve;
  globalThis.fetch=()=>new Promise(r=>{resolve=r;});
  click('save-template');click('new-tab');
  resolve({ok:true,blob:async()=>new Blob(['Template'])});await flush();
  assert.equal($('template-state').textContent,'');
  click('close-tab');assert.equal($('template-state').textContent,'SMTPL generated');
  $('ui-language').value='fr';event('ui-language','change');
  assert.equal($('template-state').textContent,'SMTPL généré');
  click('remove');event(window,'pagehide');assert.equal($('local-state').textContent,'Enregistré localement');
  assert.equal($('template-state').textContent,'SMTPL à actualiser');
 }finally{t.close();}
});
