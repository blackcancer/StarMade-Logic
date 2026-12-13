/** @fileoverview Scenario design and execution with isolated simulator instances. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument,readScenario} from '../src/index.js';
import {truthTable} from '../web/scenarios.js';

const gate=()=>LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:2,y:0,z:0},405)
 .addBlock({x:4,y:0,z:0},408).connect('n1','n3').connect('n2','n3');

test('truth tables evaluate all combinations in a fresh simulation',()=>{
 const d=gate();
 assert.deepEqual(truthTable(d,['n1','n2'],'n3',14).map(r=>r.output),[false,false,false,true]);
 assert.throws(()=>truthTable(d,[],'n3',14),/input/);
 assert.throws(()=>truthTable(d,['n3'],'n1',14),/input/);
 assert.equal(d.block('n1').active,false);
});

test('scenario authoring, import and execution leave initial states untouched',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  const d=gate();await t.open(d);await t.view('timeline');
  click('scenarios');assert($('scenario-dialog').open);
  const add=(mode,id,at,value)=>{
   $('scenario-mode').value=mode;event('scenario-mode','change');
   $('scenario-block').value=id;event('scenario-block','change');
   $('scenario-tick').value=at;$('scenario-value').value=value;click('scenario-add');
  };
  add('input','n1',1,'on');add('input','n2',2,'on');add('check','n3',4,'on');
  click('scenario-save');await t.flush();
  const data=readScenario(await t.downloads.at(-1).text());
  assert.equal(data.stimuli.length,2);assert.equal(data.assertions.length,1);
  click('scenario-run');await t.flush();assert.match($('scenario-result').textContent,/pass/i);
  click('scenario-new');assert.equal($('scenario-list').children.length,0);
  Object.defineProperty($('scenario-file'),'files',{value:[{size:20,text:async()=>JSON.stringify(data)}]});
  event('scenario-file','change');await t.flush();assert.equal($('scenario-list').children.length,3);
  $('scenario-list').querySelector('button').click();assert.equal($('scenario-list').children.length,2);
  click('scenario-run');await t.flush();assert.match($('scenario-result').textContent,/fail.*expected.*true.*got.*false/i);
  click('scenario-close');assert.deepEqual((await t.project()).blocks,d.snapshot().blocks);
 }finally{t.close();}
});

test('batch files, errors, cancelled reads, worker cancellation and sampled truth tables',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  await t.open(gate());click('scenarios');click('scenario-load');click('scenario-batch');
  const files=(id,items)=>{Object.defineProperty($(id),'files',{configurable:true,value:items});event(id,'change');};
  const scenario={format:'starmade-logic-scenario',schemaVersion:2,timeUnit:'server-tick',name:'Pair',until:10,
    assertions:[],invariants:[{id:'exclusive',kind:'not-both-active',blockIds:['n1','n2']}],stimuli:[]};
  const file={size:30,text:async()=>JSON.stringify(scenario)};
  files('scenario-file',[]);files('scenario-file',[{size:2097153}]);await t.flush();assert.match($('scenario-result').textContent,/2 MiB/);
  let resolve;files('scenario-file',[{size:1,text:()=>new Promise(r=>resolve=r)}]);click('scenario-new');resolve(JSON.stringify(scenario));await t.flush();
  assert.equal($('scenario-list').children.length,0);
  files('scenario-file',[file]);await t.flush();assert.match($('scenario-list').textContent,/Exclude/);
  files('scenario-files',[file,file]);await t.flush();assert.equal($('scenario-result').textContent.match(/Pair · pass/g).length,2);
  click('table-run');await t.flush();assert.match($('scenario-result').textContent,/toggle inputs/);
  for(const box of $('table-inputs').querySelectorAll('input'))box.checked=true;
  $('table-output').value='n3';click('table-run');await t.flush();assert.match($('scenario-result').textContent,/1 \| 1 \| 1/);
  click('scenario-run');t.workers.at(-1).handlers.message({data:{error:{message:'No result'}}});assert.match($('scenario-result').textContent,/No result/);
  click('scenario-run');const old=t.workers.at(-1);click('scenario-cancel');old.handlers.message({data:{error:{message:'stale'}}});old.handlers.error({message:'old'});assert.equal($('scenario-result').textContent,'Stopped');
  click('scenario-run');t.workers.at(-1).handlers.error({message:'Worker unavailable'});assert.equal($('scenario-result').textContent,'Worker unavailable');
  click('scenario-close');
  const bad=gate().updateBlock('n3',{type:999});await t.open(bad);
  assert.throws(()=>truthTable(bad,['n1'],'n3',14),/preflight/);
  click('scenarios');files('scenario-file',[file]);await t.flush();click('scenario-run');await t.flush();assert.match($('scenario-result').textContent,/blocked/);
 }finally{t.close();}
});

test('recording captures actual manual inputs per tab, text is literal and negative ticks fail',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  const d=gate().addBlock({x:8,y:0,z:0},479);await t.open(d);
  click('scenarios');click('scenario-record');assert(!$('scenario-dialog').open);
  click('sim-toggle');await t.flush();click('scenarios');click('scenario-record');
  assert.match($('scenario-list').textContent,/SW1/);
  $('scenario-tick').value=-1;click('scenario-add');assert.match($('scenario-result').textContent,/non-negative/);
  $('scenario-tick').value=4;
  $('scenario-block').value=d.readOnly().blocks.at(-1).id;event('scenario-block','change');
  assert(!$('scenario-text').hidden);$('scenario-text').value='<p>message</p>';click('scenario-add');
  assert.match($('scenario-list').textContent,/<p>message/);assert(!$('scenario-list').querySelector('p'));
  $('scenario-mode').value='check';event('scenario-mode','change');$('scenario-value').value='off';click('scenario-add');click('scenario-add');
  click('scenario-close');click('new-tab');click('scenarios');assert.equal($('scenario-list').children.length,0);
  click('scenario-close');click('close-tab');click('scenarios');assert.equal($('scenario-list').children.length,4);
 }finally{t.close();}
});

test('worker scenario protocol returns table rows',async()=>{
 let receive,result;
 globalThis.self={addEventListener:(name,fn)=>receive=fn,postMessage:value=>result=value};
 try{
  await import('../web/simulation-worker.js?scenario');
  receive({data:{op:'scenario',project:gate().snapshot(),task:{kind:'table',inputs:['n1','n2'],output:'n3',until:12}}});
  assert.equal(result.result.rows.length,4);
 }finally{delete globalThis.self;}
});

test('deleted targets are flagged and obsolete results clear when the definition changes',async()=>{
 const t=await appFixture();
 try{
  await t.open(gate());t.click('scenarios');t.click('scenario-add');t.click('scenario-close');t.click('remove');t.click('scenarios');
  assert.match(t.$('scenario-list').textContent,/Missing block/);
  t.click('scenario-run');await t.flush();assert.match(t.$('scenario-result').textContent,/assertion/);
  t.event('scenario-end','input');assert.equal(t.$('scenario-result').textContent,'');
 }finally{t.close();}
});

test('localized scenario results keep IDs, expected values and machine-readable files intact',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  await t.open(gate());$('ui-language').value='fr';event('ui-language','change');
  click('scenarios');$('scenario-mode').value='check';event('scenario-mode','change');
  $('scenario-block').value='n3';event('scenario-block','change');click('scenario-add');
  assert.match($('scenario-list').textContent,/Vérifier/);
  click('scenario-run');await t.flush();
  assert.match($('scenario-result').textContent,/check-1.*échec.*attendu.*true.*obtenu.*false/);
  click('scenario-save');await t.flush();
  assert.equal(readScenario(await t.downloads.at(-1).text()).assertions[0].active,true);
 }finally{t.close();}
});
