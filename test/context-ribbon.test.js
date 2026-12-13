/** @fileoverview Contextual editing and status summaries in the four views. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument} from '../src/index.js';

test('ribbon adapts to selection, physical plane and timeline and keeps incompatible pins inert',async()=>{
 const t=await appFixture(),{$,click,event,view}=t;
 try{
  click('toggle-ribbon');
  const action=id=>$('band-actions').querySelector('[data-run="'+id+'"]');
  const band=name=>document.querySelector('[data-band='+name+']').click();
  assert(action('auto-layout'));assert(!action('align-column'));assert(!action('move-selection'));
  click('clear-selection');assert(!action('remove'));assert(!action('group-selection'));
  click('select-all');assert(action('align-column'));assert(action('space-y'));
  assert(action('group-selection'));
  await view('layer');
  assert(!action('auto-layout'));assert(action('move-selection'));assert(!action('group-selection'));
  action('layer-adjacent').click();assert($('layer-adjacent').checked);
  assert.match($('workspace-status').textContent,/Y = 0.*22 blocks/);
  band('Navigate');assert(!action('toggle-map'));assert(action('fit'));
  await view('schematic');assert(action('toggle-map'));
  band('Circuit');
  await view('timeline');
  assert(!action('remove'));assert(!action('add'));assert(action('probe-pin'));
  click('find-command');
  $('finder-results').querySelector('[data-pin=probe-pin]').click();click('finder-close');
  assert(!$('quick-access').firstChild.disabled);
  await view('native');
  assert($('quick-access').firstChild.disabled);
  assert(action('native-expand'));assert(action('move-selection'));
  assert(!action('layer-adjacent'));
  click('clear-selection');assert(!action('move-selection'));
  click('find-command');assert($('finder-results').querySelector('[data-run=probe-pin]').disabled);click('finder-close');
  await view('timeline');click('clear-selection');assert(!action('probe-pin'));
  band('Output');assert(action('sim-export'));assert(action('drawing'));
  await view('layer');assert(!action('sim-export'));
  $('ui-language').value='fr';event('ui-language','change');
  band('Circuit');assert.match(action('layer-adjacent').textContent,/Couches voisines/);
  assert.match($('workspace-status').textContent,/Couches.*blocs/);
 }finally{t.close();}
});

test('footer follows physical coordinates, selection and live step without inventing rail ticks',async()=>{
 const t=await appFixture(),{$,view,event,click}=t;
 try{
  const summary=()=>$('workspace-status').textContent;
  assert.match(summary(),/22 blocks.*25 links/);
  await view('timeline');assert.match(summary(),/Step 0/);
  click('sim-step');await t.flush();assert.match(summary(),/Step 1/);assert(!summary().includes('ticks'));
  const d=LogicDocument.create().addBlock({x:4,y:2,z:-3},405).addBlock({x:0,y:7,z:5},407).connect('n1','n2');
  await t.open(d);await view('native');
  assert.match(summary(),/SW1.*X 4.*Y 2.*Z -3/);
  click('clear-selection');assert.match(summary(),/2 blocks/);
  await view('layer');$('layer-select').value='7';event('layer-select','change');
  assert.match(summary(),/Y = 7.*1 block/);
  await view('timeline');await t.flush();assert.match(summary(),/0 ticks/);
  await view('schematic');click('select-all');click('toggle-ribbon');
  assert($('band-actions').querySelector('[data-run=align-row]'));
  assert(!$('band-actions').querySelector('[data-run=space-x]'));
  await t.open(LogicDocument.create());await view('layer');
  assert.match(summary(),/0 blocks/);
 }finally{t.close();}
});

test('keyboard focus survives contextual changes and large schematics omit fixed-layout tools',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  click('toggle-ribbon');
  const action=id=>$('band-actions').querySelector('[data-run="'+id+'"]');
  action('select-all').focus();action('select-all').click();
  assert.equal(document.activeElement,action('select-all'));
  action('clear-selection').focus();action('clear-selection').click();
  assert.equal(document.activeElement,$('toggle-ribbon'));
  const d=LogicDocument.create().addBlock({x:0,y:0,z:0},410).addBlock({x:1,y:0,z:0},407).snapshot();
  d.connections=[{id:'g',target:d.blocks[0].position,controllers:Array.from({length:301},(_,i)=>({id:'c'+i,position:d.blocks[1].position}))}];
  await t.open(new LogicDocument(d));
  assert(!action('lock-symbols'));assert(!action('auto-layout'));assert(!action('group-selection'));
  click('select-all');assert(!action('align-row'));
  assert(action('remove'));
 }finally{t.close();}
});
