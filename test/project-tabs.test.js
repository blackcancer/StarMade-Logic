/** @fileoverview Open documents keep independent edits, selection and dirty state. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('new tab preserves original project and has an independent history',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event,key}=t;
  function rename(name){$('inspector-reference').value=name;event('inspector-reference','change');}
  rename('Original');await t.view('layer');click('new-tab');await t.flush();
  assert.equal($('project-tabs').querySelectorAll('[data-project-tab]').length,2);
  assert.equal($('block-count').textContent,'0');assert($('undo').disabled);
  assert(event(window,'beforeunload').defaultPrevented);
  click('demo');rename('Second');
  key('PageUp',{ctrlKey:true});await t.flush();
  assert.equal($('inspector-reference').value,'Original');
  assert(document.querySelector('[data-view=layer].selected'));
  click('undo');assert.notEqual($('inspector-reference').value,'Original');
  key('PageDown',{ctrlKey:true});assert.equal($('inspector-reference').value,'Second');
  t.confirm(false);click('close-tab');assert.equal($('inspector-reference').value,'Second');
  t.confirm(true);click('close-tab');assert($('project-tabs').hidden);assert($('close-tab').disabled);
  assert(!event(window,'beforeunload').defaultPrevented);
 }finally{t.close();}
});

test('tabs isolate runtime stimuli, breakpoints, bookmarks and recovery copies',async()=>{
 const t=await appFixture();
 try{
  const {LogicDocument}=await import('../src/index.js');
  const {click,$,event}=t;
  await t.open(LogicDocument.create('Switch').addBlock({x:0,y:0,z:0},405));
  $('inspector-reference').value='Enable';event('inspector-reference','change');await t.flush();
  click('sim-toggle');await t.flush();
  $('sim-breakpoint').checked=true;event('sim-breakpoint','change');
  click('bookmarks');$('bookmark-name').value='First';click('bookmark-save');click('bookmark-close');
  click('new-tab');click('bookmarks');assert.equal($('bookmark-list').children.length,0);click('bookmark-close');
  assert(!$('sim-breakpoint').checked);
  click('demo');$('inspector-reference').value='Other';event('inspector-reference','change');
  const tab=i=>document.querySelector('[data-project-tab="'+i+'"]').click();
  await t.view('native');tab(0);await t.flush();assert($('sim-breakpoint').checked);assert.equal($('sim-toggle').getAttribute('aria-pressed'),'true');
  tab(0);click('bookmarks');assert.match($('bookmark-list').textContent,/First/);click('bookmark-close');
  event(window,'pagehide');assert.equal(Object.keys(window.localStorage).filter(k=>k.startsWith('sml.projects.v1.draft-')).length,2);
  $('project-tabs').lastElementChild.click();tab(0);click('close-tab');
  assert.equal($('inspector-reference').value,'Other');assert(document.body.classList.contains('native-active'));
 }finally{t.close();}
});
