/** @fileoverview Sheet notes and block-relative comments. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,writeProject,readProject,exportSchematicSvg,simulationFingerprint,duplicateBlocks,insertTemplate,removeBlocks,moveSymbols} from '../src/index.js';
import {setAnnotation,defineGroup,extractSelection} from '../src/commands/CircuitEdits.js';
import {planCode,fromLink} from '../web/plan.js';
import {appFixture} from './support/app-fixture.mjs';

const base=LogicDocument.create().addBlock({x:0,y:0,z:0},407).addBlock({x:1,y:0,z:0},405);
const free={block:null,point:{x:-380,y:320},text:'<script> & note\n'+'測'.repeat(35)};
const pin={block:'n1',point:{x:12,y:90},text:'Check clock'};
const notes=d=>d.readOnly().annotations;
test('sheet notes validate before commit, survive JSON and leave native logic unchanged',()=>{
 const d=setAnnotation(setAnnotation(base,free),pin);
 assert.deepEqual(fromLink(planCode(d).url).snapshot(),d.snapshot());
 assert.equal(simulationFingerprint(d),simulationFingerprint(base));
 assert.deepEqual(notes(readProject(writeProject(d))),[free,pin]);
 for(const value of [{block:'n3'},{point:{x:0,y:NaN}},{text:' '},{text:'x'.repeat(513)},{extra:1}]){
  assert.throws(()=>setAnnotation(base,{...pin,...value}));
 }
 assert.throws(()=>setAnnotation(d,null,3));
 const changed=setAnnotation(d,{...pin,text:'Pulse'},1);
 assert.equal(notes(changed)[1].text,'Pulse');
 assert.deepEqual(notes(setAnnotation(changed,null,1)),[free]);
 assert.equal(notes(setAnnotation(setAnnotation(d,null,0),null,0)),undefined);
 const svg=exportSchematicSvg(d);
 assert.match(svg,/&lt;script&gt; &amp; note/);assert.match(svg,/CLK1/);
 assert.match(svg,/viewBox="-4\d\d /);assert.doesNotMatch(svg,/<script>/);
 const moved=moveSymbols(d,['n1'],{x:100,y:60}).block('n1').layout;
 assert(exportSchematicSvg(moveSymbols(d,['n1'],{x:100,y:60})).includes('translate('+(moved.x+12)+' '+(moved.y+90)+')'));
 const folded=defineGroup(d,['n1'],{name:'Fold',colour:'#123456',note:'',collapsed:true});
 assert.doesNotMatch(exportSchematicSvg(folded),/Check clock/);
});
test('copy and deletion remap only the comments owned by affected components',()=>{
 const d=setAnnotation(setAnnotation(base,free),pin),delta={x:0,y:0,z:3};
 const copy=duplicateBlocks(d,['n1'],delta);
 assert.deepEqual(notes(copy.document),[free,pin,{...pin,block:copy.ids[0]}]);
 assert.deepEqual(notes(duplicateBlocks(d,['n2'],delta).document),[free,pin]);
 assert.deepEqual(notes(removeBlocks(d,['n1'])),[free]);
 assert.equal(notes(removeBlocks(setAnnotation(base,pin),['n1'])),undefined);
 assert.deepEqual(notes(extractSelection(d,['n1']).document),[pin]);
 assert.equal(notes(extractSelection(d,['n2']).document),undefined);
 const inserted=insertTemplate(base,d,delta);
 assert.equal(notes(inserted.document)[1].block,inserted.ids[0]);
 assert.equal(notes(inserted.document)[0].point.x-free.point.x,inserted.document.block(inserted.ids[0]).layout.x-base.block('n1').layout.x);
});
test('context actions create, move, edit and delete annotations with undo and cancellation',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  await t.open(base);
  const panel=$('diagram'),note=()=>panel.querySelector('[data-annotation]'),input=$('annotation-text');
  function add(target,label){
   event(target,'contextmenu',{clientX:21,clientY:73});
   [...$('native-context-menu').children].find(b=>b.textContent===label).click();
  }
  add(panel,'Add note…');click('annotation-close');assert(!note());
  add(panel,'Add note…');input.value='   ';click('annotation-apply');assert($('annotation-dialog').open);
  input.value='Free';click('annotation-apply');assert.match(note().textContent,/Free/);
  const down=(button=0)=>event(note(),'pointerdown',{button,clientX:1,clientY:2,pointerId:5});
  const move=()=>event(panel,'pointermove',{pointerId:5,clientX:11,clientY:22});
  const up=()=>event(panel,'pointerup',{pointerId:5});
  down(2);down();move();event(panel,'pointercancel',{pointerId:5});assert.equal(note().getAttribute('transform'),'translate(21 73)');
  down();event(panel,'pointermove',{pointerId:6});up();click('annotation-close');
  down();move();up();assert.equal(note().getAttribute('transform'),'translate(31 93)');
  down();up();assert.equal(input.value,'Free');
  input.value='two\n\nlines';click('annotation-apply');assert.equal(note().querySelectorAll('text').length,3);
  key('Tab',{},note());key('Enter',{},note());click('annotation-remove');assert(!note());
  click('undo');assert(note());event(note(),'contextmenu');click('annotation-remove');
  add(panel.querySelector('[data-block-id=n1]'),'Attach note…');input.value='Clock';click('annotation-apply');
  assert.match(note().textContent,/CLK1/);
  key('Delete',{},note());assert(!note());assert.equal((await t.project()).blocks.length,2);
  const svg=panel.querySelector('svg');
  svg.setAttribute('data-routing-detail','adaptive');
  event(panel,'contextmenu',{clientX:21,clientY:73});
  assert.doesNotMatch($('native-context-menu').textContent,/Add note/);
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});

test('adaptive notes keep their anchor, free coordinates and SVG bounds across viewport and filters',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  const data=base.addBlock({x:2,y:0,z:0},410).snapshot();
  data.nextId=1000;
  data.connections=[{id:'g',target:data.blocks[1].position,controllers:Array.from({length:301},(_,i)=>({id:'c'+i,position:data.blocks[0].position}))}];
  const panel=$('diagram');
  Object.defineProperties(panel,{clientWidth:{value:20000},clientHeight:{value:20000}});
  await t.open(setAnnotation(new LogicDocument(data),free));click('link-detail');
  const note=i=>panel.querySelector('[data-annotation="'+i+'"]');
  assert.match(note(0).textContent,/<script> & note/);
  assert(panel.firstElementChild.viewBox.baseVal.x<=-380);
  function add(target,label,text){
   event(target,'contextmenu',{clientX:250,clientY:340});
   const action=[...$('native-context-menu').children].find(b=>b.textContent===label);
   assert(action);action.click();$('annotation-text').value=text;click('annotation-apply');
  }
  add(panel,'Add note…','Overview');
  assert.equal(note(1).getAttribute('transform'),'translate(250 340)');
  const block=id=>panel.querySelector('g[data-block-id='+id+']');
  add(block('n1'),'Attach note…','Timing');assert.match(note(2).textContent,/CLK1/);
  add(block('n3'),'Attach note…','Other');
  const coords=el=>el.getAttribute('transform').match(/-?\d+/g).map(Number);
  const anchor=coords(block('n1'));
  assert.deepEqual(coords(note(2)),[anchor[0],anchor[1]+86]);
  event(note(2),'pointerdown',{button:0,pointerId:5,clientX:10,clientY:10});
  event(panel,'pointermove',{pointerId:5,clientX:30,clientY:45});
  event(panel,'pointerup',{pointerId:5});
  assert.deepEqual(coords(note(2)),[anchor[0]+20,anchor[1]+121]);
  event(block('n1'),'pointerdown',{button:0,pointerId:7,clientX:1,clientY:1});
  event(panel,'pointermove',{pointerId:7,clientX:54,clientY:81,altKey:true});event(panel,'pointerup',{pointerId:7});
  const moved=coords(block('n1'));
  assert.deepEqual(coords(note(2)),[moved[0]+20,moved[1]+121]);
  $('link-direction').value='out';event('link-direction','change');
  assert(note(2));assert(!note(3));assert(note(0));
  click('svg');await t.flush();
  const xml=await t.downloads.at(-1).text();
  assert.match(xml,/Timing/);assert.match(xml,/Overview/);assert.doesNotMatch(xml,/Other|<script>/);
  key('Delete',{},note(2));assert(!panel.textContent.includes('Timing'));click('undo');assert(note(2));
  click('link-map');assert(!note(0));
  const saved=await t.project();assert.deepEqual(saved.connections,data.connections);assert.equal(saved.annotations.length,4);
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});
