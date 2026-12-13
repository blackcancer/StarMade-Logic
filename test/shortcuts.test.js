/** @fileoverview Workspace shortcut overrides, keyboard layouts and browser boundaries. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('workspace captures a keyboard layout independent command, rejects conflicts and restores defaults',async()=>{
 const t=await appFixture();try{
  const {click,$,key,event}=t;
  click('workspace-settings');click('edit-shortcuts');
  const bind=(id,k,flags={})=>{
   $('shortcut-command').value=id;event('shortcut-command','change');
   click('shortcut-record');key(k,flags,$('shortcut-record'));
  };
  bind('undo','s',{ctrlKey:true});assert.match($('shortcut-status').textContent,/Save project/);
  bind('undo','y',{metaKey:true});assert.match($('shortcut-status').textContent,/Redo/);
  bind('undo','Tab');assert.match($('shortcut-status').textContent,/reserved/i);
  bind('undo','1',{code:'Digit1'});assert.match($('shortcut-status').textContent,/reserved/i);
  bind('undo','t',{ctrlKey:true});assert.match($('shortcut-status').textContent,/reserved/i);
  bind('undo','AltGraph',{altKey:true,ctrlKey:true});key('Escape',{},$('shortcut-record'));
  bind('undo','Dead');assert.match($('shortcut-status').textContent,/reserved/i);
  bind('undo','Shift');key('Q',{code:'KeyA',shiftKey:true,ctrlKey:true},$('shortcut-record'));
  assert.equal($('shortcut-record').textContent,'Ctrl+Shift+Q');
  assert.equal($('undo').getAttribute('aria-keyshortcuts'),'Control+Shift+Q');
  assert.match(document.querySelector('[data-command=undo] kbd').textContent,/Ctrl\+Shift\+Q/);
  assert.match($('undo').dataset.tooltip,/Ctrl\+Shift\+Q/);
  click('shortcut-close');click('settings-close');
  click('remove');assert.equal($('block-count').textContent,'21');
  key('z',{ctrlKey:true});assert.equal($('block-count').textContent,'21');
  key('q',{ctrlKey:true,shiftKey:true},$('inspector-reference'));assert.equal($('block-count').textContent,'21');
  key('Q',{code:'KeyA',metaKey:true,shiftKey:true});assert.equal($('block-count').textContent,'22');
  click('find-command');$('finder-search').value='undo';event('finder-search','input');
  assert.match($('finder-results').textContent,/Ctrl\+Shift\+Q/);click('finder-close');
  click('show-help');click('help-keys');assert.match($('help-results').textContent,/Ctrl\+Shift\+Q/);click('close-help');
  click('workspace-settings');click('edit-shortcuts');bind('sim-run','j');bind('sim-step','k');bind('sim-prev','h');
  assert.equal($('sim-pause').getAttribute('aria-keyshortcuts'),'J');
  bind('find-block','F6');bind('remove','Delete');
  bind('copy-selection','z',{ctrlKey:true});$('shortcut-command').value='undo';event('shortcut-command','change');
  click('shortcut-reset');assert.match($('shortcut-status').textContent,/Copy selection/);
  click('shortcut-close');click('settings-close');
  await t.flush();key('F6');assert($('finder').open);click('finder-close');
  key('k');assert.equal($('sim-cursor').value,'1');key('h');assert.equal($('sim-cursor').value,'0');
  key('j');assert(!$('sim-pause').disabled);key('j');assert($('sim-pause').disabled);
  click('workspace-settings');click('edit-shortcuts');click('shortcut-all');
  assert.equal($('undo').getAttribute('aria-keyshortcuts'),'Control+Z');
  bind('find-command','b',{altKey:true});click('shortcut-reset');assert.equal($('shortcut-record').textContent,'Ctrl+Shift+P');
  click('shortcut-record');click('shortcut-record');key('x',{},$('shortcut-record'));
  click('shortcut-record');event('shortcut-dialog','cancel');click('shortcut-close');click('settings-close');
  assert(!key('x',{isComposing:true}).defaultPrevented);
  assert(key('s',{ctrlKey:true},$('inspector-reference')).defaultPrevented);await t.flush();
  key('PageDown',{ctrlKey:true});key('F2');key('Escape');click('clear-selection');key('F2');key('c');key('g',{ctrlKey:true});
  await t.view('layer');key('m');key('r');await t.view('native');key('r',{repeat:true});key('r');
  click('workspace-settings');click('edit-shortcuts');bind('save-project','s');
  click('shortcut-close');click('settings-close');
  assert(!key('s',{},$('inspector-reference')).defaultPrevented);
 }finally{t.close();}
});

test('stored swaps reload atomically and invalid or inaccessible preferences fall back safely',async()=>{
 const {workbenchDOM}=await import('./support/dom.mjs');
 const {installShortcuts}=await import('../web/shortcuts.js');
 for(const [saved,expected] of [
  [[['undo','Ctrl+S'],['save-project','Ctrl+Z']],'save-project'],
  [[['unknown','Ctrl+Q']],'undo'],[[['undo',17]],'undo'],[[['undo','Ctrl+S']],'undo'],
  [[['redo','Ctrl+Y']],'undo'],[[['undo','Ctrl+Y']],'undo'],[[['undo','Ctrl+O'],['undo','Ctrl+S']],'undo'],
  [null,'undo']
 ]){
  const t=await workbenchDOM();
  try{
   if(saved)window.localStorage.setItem('sml.shortcuts.v1',JSON.stringify(saved));
   else Object.defineProperty(window,'localStorage',{get(){throw Error('disabled');}});
   const shortcuts=installShortcuts(document);
   assert.equal(shortcuts.resolve({key:'z',ctrlKey:true}),expected);
   assert.equal(shortcuts.resolve({key:'z',ctrlKey:true,isComposing:true}),null);
   assert.equal(shortcuts.resolve({key:'y',ctrlKey:true}),'redo');
   if(!saved){
    t.$('shortcut-all').click();
    assert.match(t.$('shortcut-status').textContent,/session/);
   }
  }finally{t.close();}
 }
});
test('shortcut capture and conflicts follow the language including the existing action name',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  $('ui-language').value='fr';event('ui-language','change');
  click('workspace-settings');click('edit-shortcuts');$('shortcut-command').value='undo';event('shortcut-command','change');
  click('shortcut-record');assert.match($('shortcut-record').textContent,/touches/);
  key('s',{ctrlKey:true},$('shortcut-record'));assert.match($('shortcut-status').textContent,/Déjà attribué.*Enregistrer le projet/);
  key('q',{ctrlKey:true,shiftKey:true},$('shortcut-record'));assert.match($('shortcut-status').textContent,/appareil/);
  assert.equal($('undo').dataset.tooltip,'Annuler la dernière modification · Ctrl+Shift+Q');
  assert.match($('sim-toggle').dataset.tooltip,/étapes précédentes/);
  assert.match($('project-settings').dataset.tooltip,/auteur/);
  $('ui-language').value='de';event('ui-language','change');
  assert.equal($('undo').dataset.tooltip,'Letzte Änderung rückgängig machen · Ctrl+Shift+Q');
  assert.equal($('shortcut-record').textContent,'Ctrl+Shift+Q');
 }finally{t.close();}
});
