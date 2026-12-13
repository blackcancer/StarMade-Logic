/** @fileoverview Help follows the real action and component, even inside another modal. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument} from '../src/index.js';

test('F1 follows command identity in menus, ribbon, keyboard settings and search without running it',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  function check(target,topic,shortcut){
   assert(key('F1',{},target).defaultPrevented);
   assert.equal($('help-results').firstChild.dataset.guide,topic);
   assert($('help-context').textContent.trim());
   if(shortcut)assert($('help-context').textContent.includes(shortcut));
   click('close-help');
  }
  check($('save-project'),'project','Ctrl+S');
  check(document.querySelector('[data-command=copy-selection]'),'groups','Ctrl+C');
  check($('sim-step'),'playback','ArrowRight');
  check($('signal-cause'),'timeline');
  check($('problem-status'),'problems');
  check($('open-plan'),'drawing');
  check($('rotate-brush'),'native','R');
  check($('position-tab'),'layer');
  check(document.querySelector('[data-view=timeline]'),'timeline');
  check($('auto-layout'),'schematic');
  check($('workspace-settings'),'schematic');
  check($('search'),'schematic');
  document.querySelector('[data-band=Output]').click();
  check($('band-actions').querySelector('[data-run=drawing]'),'drawing');
  click('find-command');
  check($('finder-results').querySelector('[data-run=sim-export]'),'timeline');
  check($('finder-results').querySelector('[data-pin=save-project]'),'project','Ctrl+S');
  $('finder-search').value='save project';event('finder-search','input');
  check($('finder-search'),'project','Ctrl+S');
  $('finder-search').value='qzzx';event('finder-search','input');
  check($('finder-search'),'schematic');
  assert($('finder').open);click('finder-close');
  click('edit-shortcuts');$('shortcut-command').value='wire';event('shortcut-command','change');
  check($('shortcut-record'),'wire','C');click('shortcut-close');
  assert.equal(t.downloads.length,0);assert(!$('drawing-dialog').open);
 }finally{t.close();}
});

test('component help resolves placed references, physical controls, search results and unknown types',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  function block(node,id,name){
   key('F1',{},node);
   assert.equal($('help-symbols').getAttribute('aria-pressed'),'true');
   assert.equal($('help-reader').querySelector('p').textContent.split(' · ').at(-1),'#'+id);
   assert($('help-reader').textContent.includes(name));
   click('close-help');
  }
  block($('block-list').querySelector('[data-block-id=n2] small'),407,'CLK2');
  block($('diagram').querySelector('[data-block-id=n18] path'),409,'OR18');
  document.querySelector('[data-inspector=links]').click();
  const peer=document.querySelector('[data-panel=links] [data-peer]');
  block(peer,662,'RL');
  click('find-block');block($('finder-results').children[0],672,'SPD1');click('finder-close');
  click('add');block($('add-palette').querySelector('[data-type="410"]'),410,'NOT');$('add-dialog').close();
  document.querySelector('[data-library=palette]').click();
  block($('info-407'),407,'Delay');
  block(document.querySelector('[data-component-type="407"]'),407,'14');
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},5).updateBlock('n1',{label:'<b>Hull</b>'}));
  block($('inspector-reference'),5,'<b>Hull</b>');assert(!$('help-reader').querySelector('b'));
  click('clear-selection');key('F1',{},$('inspector-reference'));assert.equal($('help-topics').getAttribute('aria-pressed'),'true');
  assert($('undo').disabled);
 }finally{t.close();}
});

test('each guide has a full size annotated capture and bilingual synonym search',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('show-help');
  for(const b of $('help-results').children){
   b.click();
   const pic=$('help-reader').querySelector('.manual-capture img');
   assert(pic.src.endsWith('/web/manual/'+b.dataset.guide+'.svg'));assert(pic.alt);
   assert.equal($('help-reader').querySelectorAll('.manual-capture figcaption span').length,2);
   pic.click();assert($('help-reader').querySelector('.manual-capture').classList.contains('expanded'));
  }
  const find=v=>{$('help-search').value=v;event('help-search','input');};
  for(const [term,id] of [['câblage','wire'],['chronogramme','timeline'],['déboguer','problems'],['cartouche','drawing'],['calques','layer']]){
   find(term);assert($('help-results').querySelector('[data-guide='+id+']'));
  }
  const svg=await (await import('node:fs/promises')).readFile('web/manual/schematic.svg','utf8');
  const data=svg.match(/href="([^"]+)"/)[1];
  globalThis.STARMADE_LOGIC_HOST.manual={schematic:data};
  click('help-topics');assert.equal($('help-reader').querySelector('.manual-capture img').src,data);
  click('help-symbols');find('inverter');assert($('help-results').querySelector('[data-type="410"]'));
  find('timer');assert($('help-results').querySelector('[data-type="407"]'));
 }finally{t.close();}
});
test('F1 explains general commands in the help language without losing the current view',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  click('find-command');
  const ids=['select-circuit','select-all','clear-selection','remove','nav-back','nav-forward','bookmarks','find-block','focus-selection','zoom-out','zoom-in','fit','toggle-panels','move-selection','undo','redo','workspace-settings','show-help'];
  const labels=new Set();
  for(const id of ids){
   key('F1',{},$('finder-results').querySelector('[data-run="'+id+'"]'));
   assert.equal($('help-results').firstChild.dataset.guide,'schematic');
   const texts=new Set();
   for(const language of ['en','fr','de','es','ru','ja']){
    $('help-language').value=language;event('help-language','change');
    const text=$('help-command').textContent;
    assert(text.length>8,id);texts.add(text);labels.add(text);
   }
   assert.equal(texts.size,6,id);click('close-help');
  }
  assert.equal(labels.size,ids.length*6);
  click('finder-close');key('F1',{},$('sim-step'));assert.equal($('help-command').textContent,'');click('close-help');
  key('F1',{},$('inspector-reference'));assert.equal($('help-command').textContent,'');
  assert.equal($('block-count').textContent,'22');
 }finally{t.close();}
});
