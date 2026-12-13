/** @fileoverview Hands-on native training, skill checks and project isolation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {SmtplAdapter} from '../src/index.js';

test('ten downloadable SMTPL lessons verify real editor actions without replacing the original tab',async()=>{
 const decoder=await loadDecoder(),reader=new SmtplAdapter(decoder);
 const t=await appFixture({decoder}),{$,event,click,key,flush}=t;
 try{
  $('inspector-reference').value='KeepMe';event('inspector-reference','change');
  const begin=async i=>{
   click('show-help');click('help-lessons');
   assert.equal($('help-results').children.length,10);
   $('help-results').children[i].click();
   click('lesson-file');
   const bytes=new Uint8Array(await t.downloads.at(-1).arrayBuffer());
   const d=reader.read(bytes);
   if(i===8)assert.deepEqual(Buffer.from(bytes),await (await import('node:fs/promises')).readFile('test/fixtures/arkahys-10hz-clock.smtpl'));
   assert.equal(d.blockCount,[2,3,4,3,3,3,3,5,22,3][i]);
   click('help-start');await flush();
   assert(!$('help-dialog').open);assert(!$('coach').hidden);
   assert.equal($('block-count').textContent,String(d.blockCount));
   assert.equal($('project-tabs').querySelectorAll('[data-project-tab]').length,2);
  };
  const pick=i=>key('Enter',{},$('diagram').querySelector('[data-block-id=n'+i+']'));
  const toggle=async()=>{click('sim-toggle');await flush();};
  const seek=n=>{$('sim-cursor').value=String(n);event('sim-cursor','input');};
  const last=()=>seek($('sim-cursor').max);
  function check(n){
   click('coach-next');
   assert.equal($('coach-count').textContent,n===3?'3 / 3':(n+1)+' / 3',$('coach-step').textContent);
   assert.equal($('coach-feedback').dataset.result,'pass',$('coach-step').textContent);
  }
  for(let i=0;i<10;i++){
   await begin(i);
   click('coach-next');assert.equal($('coach-feedback').dataset.result,'retry');
   if(i===0){
    $('project-tabs').children[0].click();click('coach-next');assert.match($('coach-feedback').textContent,/tab/);
    $('project-tabs').children[1].click();await flush();
   }
   if([3,4,5].includes(i)){
    pick(i===4?3:2);key('c');pick(i===4?2:3);await flush();check(1);
    pick(1);await toggle();check(2);
    if(i===4)await t.view('timeline');
    last();assert.match($('coach-position').textContent,i===4?/28 ticks/:/14 ticks/);
   }else if(i===6){
    pick(2);click('terminal-tab');check(1);
    $('properties').elements.namedItem('initial').value='[ADD] GO';event('properties','submit');await flush();check(2);
    pick(1);await toggle();last();
   }else if(i===8){
    pick(7);check(1);await t.view('timeline');check(2);seek(8);assert.doesNotMatch($('coach-position').textContent,/ticks/);
   }else if(i===9){
    click('problem-status');$('problem-list').querySelector('[data-code=W_MISSING_INPUT] button').click();check(1);
    pick(1);key('c');pick(2);await flush();check(2);
    pick(1);await toggle();last();
   }else{
    await toggle();check(1);
    if(i===2){last();check(2);pick(2);await toggle();last();}
    else if(i===7){seek(5);check(2);last();}
    else {last();check(2);pick([2,3][i]);}
   }
   check(3);click('coach-next');assert($('coach').hidden);
   click('close-tab');await flush();assert.equal($('inspector-reference').value,'KeepMe');assert(!$('undo').disabled);
  }
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});

test('server lessons use native import and a closed manual cannot steal focus after decoding',async()=>{
 const t=await appFixture({offline:false}),{$,click,event,flush}=t;
 try{
  click('drawing');t.key('F1',{},$('drawing-number'));click('help-lessons');assert($('help-start').disabled);click('close-help');click('drawing-close');
  click('show-help');$('help-language').value='fr';event('help-language','change');
  click('help-lessons');assert.match($('help-reader').textContent,/interrupteur/);
  const adapter=new SmtplAdapter(await loadDecoder());
  let finish;
  globalThis.fetch=async(url,{body})=>{
   assert.match(url,/^\/api\/import/);
   await new Promise(resolve=>{finish=resolve;});
   return {ok:true,json:async()=>adapter.read(body).snapshot()};
  };
  click('help-start');click('close-help');finish();await flush();
  assert($('coach').hidden);assert($('project-tabs').hidden);
  click('show-help');click('help-lessons');click('help-start');finish();await flush();
  assert.equal($('coach').lang,'fr');click('coach-next');assert.match($('coach-feedback').textContent,/encore/);
  click('coach-close');click('show-help');click('help-lessons');
  globalThis.fetch=async()=>({ok:false,json:async()=>({message:'SDK unavailable'})});
  click('help-start');await flush();assert.match($('help-reader').textContent,/SDK unavailable/);
  assert(!$('help-start').disabled);assert($('help-dialog').open);
 }finally{t.close();}
});
