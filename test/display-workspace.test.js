/** @fileoverview Expanded Display editing uses detached samples and commits one authoring edit. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {simulationDemo,LogicDocument} from '../src/index.js';

function setup(t){
 const {click,$,event}=t;
 const edit=(key,value)=>{$('display-'+key).value=value;event('display-'+key,'input');};
 const select=id=>{event($('block-list').querySelector('[data-block-id='+id+']'),'click');click('terminal-tab');click('display-expand');};
 return {edit,select};
}
test('Display preview uses real destinations, trial variables and runtime inputs without modifying the project',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t,{edit,select}=setup(t);
  const doc=simulationDemo().addBlock({x:10,y:2,z:0},479).connect('n1','n24');
  await t.open(doc);select('n2');
  assert($('display-dialog').open);assert.match($('display-title').textContent,/Command Display/);
  assert.equal($('display-target').options.length,3);
  assert.match($('display-target').textContent,/Write trigger.*Status Display/);
  assert.equal($('display-result').textContent,'Status: READY');
  $('display-target').selectedIndex=1;event('display-target','change');assert.equal($('display-before').value,'');
  $('display-target').selectedIndex=0;event('display-target','change');
  edit('before','8');edit('variables','speed=3\n\nunit=km=h');edit('source','[=]x * speed');
  assert.equal($('display-result').textContent,'24');
  assert.match($('display-state').textContent,/unit=km=h/);
  edit('variables','invalid');assert.match($('display-feedback').textContent,/name=value/);
  edit('variables','speed=3');edit('source','[set:count=2][unset:speed]');assert.equal($('display-state').textContent,'count=2');
  edit('source','[DEL]bad');assert.match($('display-feedback').textContent,/previous text/);
  edit('source','[REPLACEALL].*[WITH]x');assert.match($('display-feedback').textContent,/literal/);
  edit('source','<script>example</script>');assert.equal($('display-result').children.length,0);
  t.confirm(false);click('display-cancel');assert($('display-dialog').open);
  t.confirm(true);click('display-cancel');assert(!$('display-dialog').open);
  assert.deepEqual(await t.project(),doc.snapshot());
 }finally{t.close();}
});

test('literal find, insert, cursor and Ctrl+Enter commit a single reversible text edit',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event,key}=t,{edit,select}=setup(t);
  const doc=simulationDemo();await t.open(doc);select('n3');
  assert.equal($('display-target').options.length,1);assert.equal($('display-before').value,'');
  const source=$('display-source');
  edit('source','AA.AA\nAA');edit('query','AA');click('display-next');
  assert.equal(source.selectionStart,0);click('display-next');assert.equal(source.selectionStart,3);
  click('display-previous');assert.equal(source.selectionStart,0);click('display-previous');assert.equal(source.selectionStart,6);
  assert.match($('display-position').textContent,/2.*3/);
  edit('replacement','$1');click('display-replace');assert.equal(source.value,'AA.AA\n$1');
  click('display-all');assert.equal(source.value,'$1.$1\n$1');
  edit('query','1');assert.equal($('display-matches').textContent,'3 matches');edit('query','missing');click('display-next');assert.match($('display-matches').textContent,/No match/);
  edit('query','');assert($('display-all').disabled);
  key('f',{ctrlKey:true},source);assert.equal(document.activeElement,$('display-query'));
  edit('source','');$('display-snippet').value='[=]';click('display-insert');assert.equal(source.value,'[=]x + 1');
  edit('source','[ADD] done');key('Enter',{ctrlKey:true},source);await t.flush();
  assert(!$('display-dialog').open);assert.equal((await t.project()).texts[1].initial,'[ADD] done');
  click('undo');assert.deepEqual(await t.project(),doc.snapshot());
  click('display-expand');click('display-cancel');assert(!$('display-dialog').open);
 }finally{t.close();}
});

test('empty record, explicit removal, field limits and stale edits are independent',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t,{edit,select}=setup(t);
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},479);await t.open(doc);select('n1');
  assert(!$('display-store').checked);edit('source','v');assert($('display-store').checked);
  edit('source','');click('display-apply');assert.equal((await t.project()).texts[0].initial,'');
  click('display-expand');$('display-store').checked=false;event('display-store','change');click('display-apply');
  assert.deepEqual(await t.project(),doc.snapshot());
  click('display-expand');edit('source','a'.repeat(65535));edit('query','a');edit('replacement','bb');click('display-all');
  assert.match($('display-matches').textContent,/limit/);click('display-insert');assert.match($('display-matches').textContent,/limit/);assert.equal($('display-source').value.length,65535);
  const cancel=event('display-dialog','cancel');assert(cancel.defaultPrevented);
  click('display-expand');edit('source','text');click('clear-selection');click('display-apply');
  assert.match($('display-feedback').textContent,/selection/);click('display-cancel');
  assert.deepEqual(await t.project(),doc.snapshot());
 }finally{t.close();}
});

test('playback sample, native undo insertion and shortcut precedence keep simulation separate',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event,key}=t,{edit,select}=setup(t);
  await t.open(simulationDemo());click('sim-toggle');await t.flush();
  $('sim-cursor').value=$('sim-cursor').max;event('sim-cursor','input');select('n2');
  $('display-live').checked=true;event('display-live','change');assert.equal($('display-before').value,'Status: READY');
  assert.equal($('display-result').textContent,'Status: READY READY');
  $('display-target').selectedIndex=1;event('display-target','change');assert.equal($('display-before').value,'');
  click('display-apply');assert($('undo').disabled);
  click('display-expand');const source=$('display-source');
  key('a',{},source);key('f',{metaKey:true},source);assert($('display-search').open);
  edit('source','Hi Hi');edit('query','Hi');edit('replacement','Bye');source.setSelectionRange(0,0);
  document.execCommand=(command,ui,value)=>{
    assert.equal(command,'insertText');source.setRangeText(value,source.selectionStart,source.selectionEnd,'end');event(source,'input');return true;
  };
  click('display-replace');assert.equal(source.value,'Bye Hi');
  delete document.execCommand;
  edit('source','[=]si');assert(!source.closest('.terminal-editor').querySelector('.terminal-completions').hidden);
  key('Enter',{ctrlKey:true},source);assert(!$('display-dialog').open);
  assert.equal((await t.project()).texts[0].initial,'[=]si');
 }finally{delete document.execCommand;t.close();}
});

test('opening and applying unchanged multiline Display content preserves raw CRLF bytes',async()=>{
 const t=await appFixture();
 try{
  const doc=simulationDemo().setInitialText('n2','[ADD]a\r\nb');await t.open(doc);
  setup(t).select('n2');t.click('display-apply');
  assert.equal((await t.project()).texts[0].initial,'[ADD]a\r\nb');
  assert(t.$('undo').disabled);
  t.$('properties').elements.namedItem('initial').value='Pending';
  t.click('display-expand');t.click('display-apply');
  assert.equal((await t.project()).texts[0].initial,'Pending');
 }finally{t.close();}
});

test('Display relationship navigation follows real sources, triggers and targets with custom references',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  const doc=simulationDemo().updateBlock('n2',{label:'Formula'}).addBlock({x:10,y:2,z:0},479).connect('n1','n24');
  await t.open(doc);
  const links=()=>$('display-relations').querySelectorAll('button');
  assert.equal(links().length,3);
  assert.equal(links()[0].textContent,'Formula');
  links()[0].click();assert.equal($('inspector-reference').value,'Formula');
  assert(!document.querySelector('#terminal-panel').classList.contains('hidden'));
  assert.equal(links().length,3);links()[1].click();assert.equal($('inspector-reference').value,'Status Display');
  assert.equal(links().length,2);
  assert.match($('display-relations').textContent,/Formula/);
  links()[1].click();assert.equal($('inspector-reference').value,'Write trigger');
  assert(!document.querySelector('[data-panel=runtime]').classList.contains('hidden'));
  event($('block-list').querySelector('[data-block-id=n9]'),'click');assert($('display-relations').hidden);
  click('clear-selection');assert($('display-relations').hidden);
  assert.deepEqual(await t.project(),doc.snapshot());
 }finally{t.close();}
});

test('native Display proof is detached, invalidates on edits, handles stale jobs and missing assets',async()=>{
 const t=await appFixture({offline:false});
 try{
  const {click,$,event}=t,{edit,select}=setup(t),calls=[];
  t.engine.displayProof=(...args)=>{calls.push(args);return 'data:image/png;base64,QQ==';};
  await t.open(simulationDemo());select('n2');
  click('display-render');await t.flush();
  assert.equal(calls[0][0],'Status: READY');assert.equal(calls[0][1],simulationDemo().block('n3').orientation);
  assert(!$('display-image').hidden);
  edit('source','[=]x+2');assert($('display-image').hidden);
  $('display-target').value='';event('display-target','change');edit('before','8');
  click('display-render');await t.flush();assert.deepEqual(calls.at(-1),['10',simulationDemo().block('n2').orientation]);
  t.engine.displayProof=()=>{throw Error('Native display overflow');};
  click('display-render');await t.flush();assert.match($('display-note').textContent,/overflow/);
  let resolve;t.engine.displayProof=()=>new Promise(done=>{resolve=done;});
  click('display-render');await t.flush();edit('before','4');resolve('old');await t.flush();assert($('display-image').hidden);
  edit('variables','bad');assert($('display-render').disabled);click('display-cancel');
  assert.deepEqual(await t.project(),simulationDemo().snapshot());
 }finally{t.close();}
 const offline=await appFixture();
 try{
  await offline.open(simulationDemo());setup(offline).select('n2');offline.click('display-render');await offline.flush();
  assert.match(offline.$('display-note').textContent,/StarMade folder/);
 }finally{offline.close();}
});

test('independent writers retain their own trigger and ambiguous neighbours never gain a false link',async()=>{
 const t=await appFixture();
 try{
  const {click,$}=t;
  const doc=simulationDemo().addBlock({x:12,y:0,z:0},405).addBlock({x:13,y:0,z:0},479).connect('n24','n3');
  await t.open(doc);
  const target=()=>$('block-list').querySelector('[data-block-id=n3]').click();
  target();
  const groups=()=>$('display-relations').children;
  assert.equal(groups().length,2);
  assert.match(groups()[0].textContent,/Command Display.*Write trigger/);
  assert.match(groups()[1].textContent,/DISP25.*SW24/);
  groups()[1].querySelector('button').click();assert.equal($('inspector-reference').value,'DISP25');
  await t.open(doc.addBlock({x:11,y:0,z:0},479));target();
  assert.equal(groups().length,1);assert.doesNotMatch($('display-relations').textContent,/DISP25/);
  click('clear-selection');
 }finally{t.close();}
});

test('localized expanded terminal keeps command labels, expressions and trial data separate',async()=>{
 const t=await appFixture(),{$,event,click}=t;
 try{
  const {select,edit}=setup(t);const demo=simulationDemo();await t.open(demo);
  $('ui-language').value='fr';event('ui-language','change');select('n2');
  assert.match($('display-snippet').options[0].textContent,/\[ADD\].*Ajouter du texte/);
  assert.equal($('display-snippet').options[0].value,'[ADD]');
  assert.match($('display-target').textContent,/Valeur d’essai/);
  edit('before','6');edit('variables','gain=4');edit('source','[=]x * gain');assert.equal($('display-result').textContent,'24');
  edit('query','gain');assert.equal($('display-matches').textContent,'1 occurrence');
  t.confirm(true);click('display-cancel');assert.deepEqual(await t.project(),demo.snapshot());
 }finally{t.close();}
});
