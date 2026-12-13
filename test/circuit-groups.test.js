/** @fileoverview Group membership and reusable circuit boundaries. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,writeProject,readProject,exportSchematicSvg,simulationFingerprint,duplicateBlocks,insertTemplate,removeBlocks} from '../src/index.js';
import {moveGroup,defineGroup,extractGroup,ungroup} from '../src/commands/CircuitEdits.js';
import {appFixture} from './support/app-fixture.mjs';

const settings={name:'Pulse & <hold>',colour:'#abcdef',note:'Test <text> & "call"',collapsed:false};
function fixture(){
 let d=LogicDocument.create();
 for(const x of [0,1,2,3,4])d=d.addBlock({x,y:0,z:0},x===2?479:407);
 return d.setInitialText('n3','Saved').setInitialText('n4','Outside')
  .connect('n1','n2').connect('n2','n3').connect('n3','n4').connect('n4','n5').connect('n5','n2');
}
const members=['n2','n3','n4'];
test('named groups validate ownership, survive round trips and never affect simulation',()=>{
 const d=fixture(),g=defineGroup(d,members,settings);
 assert.equal(simulationFingerprint(d),simulationFingerprint(g));
 assert.deepEqual(readProject(writeProject(g)).readOnly().groups,[{...settings,members}]);
 assert.throws(()=>defineGroup(g,['n2'],settings),/already/);
 assert.throws(()=>defineGroup(d,['n1'],{...settings,name:' '}),/name/);
 assert.throws(()=>defineGroup(d,['n1'],{...settings,colour:'red'}),/colour/);
 assert.throws(()=>defineGroup(d,['n1'],{...settings,collapsed:1}),/collapsed/);
 assert.throws(()=>defineGroup(d,['n1'],{...settings,note:'x'.repeat(513)}),/note/);
 assert.throws(()=>defineGroup(d,[],settings),/member/);
 assert.throws(()=>defineGroup(d,['absent'],settings),/member/);
 assert.throws(()=>defineGroup(g,members,settings,3),/group/i);
 assert.throws(()=>ungroup(g,-1),/group/i);
 assert.deepEqual(ungroup(g,0).snapshot(),d.snapshot());
 assert.deepEqual(g.removeBlock('n2').readOnly().groups[0].members,['n3','n4']);
 assert.equal(removeBlocks(g,members).readOnly().groups,undefined);
 const renamed=defineGroup(g,['n1','n2'],{...settings,name:'Entry'},0);
 assert.equal(renamed.readOnly().groups[0].name,'Entry');
 const svg=exportSchematicSvg(g);assert.match(svg,/data-group-frame="0"/);assert.match(svg,/Pulse &amp; &lt;hold&gt;/);assert.match(svg,/Test &lt;text&gt;/);
});
test('folding keeps exact external edges, exposes boundary blocks and leaves hidden internals in authoring data',()=>{
 const d=fixture(),g=defineGroup(d,members,{...settings,collapsed:true});
 const svg=exportSchematicSvg(g);assert.equal((svg.match(/data-wire="true"/g)??[]).length,3);
 assert(!svg.includes('data-block-id="n3"'));
 for(const id of ['n1','n2','n4','n5'])assert(svg.includes('data-block-id="'+id+'"'));
 assert.match(svg,/data-group-folded="true"/);
 assert.deepEqual(d.getEdges(),g.getEdges());
 const all=defineGroup(d,d.readOnly().blocks.map(b=>b.id),{...settings,collapsed:true});
 const folded=exportSchematicSvg(all);assert(!folded.includes('data-wire="true"'));assert(folded.includes('data-group-frame'));
 assert.equal((exportSchematicSvg(ungroup(all,0)).match(/data-wire="true"/g)??[]).length,5);
});
test('copy and reinsert internal metadata and wiring without binding to neighbouring blocks',()=>{
 const d=fixture(),group=defineGroup(d,members,settings),part=extractGroup(group,0);
 assert.equal(part.boundary,3);assert.equal(part.document.blockCount,3);
 assert.equal(part.document.initialText('n3'),'Saved');assert.equal(part.document.getEdges().length,2);
 assert.equal(part.document.name,settings.name);
 const copy=duplicateBlocks(group,members,{x:0,y:1,z:0});
 assert.deepEqual(copy.document.readOnly().groups[1].members,copy.ids);
 assert.equal(duplicateBlocks(group,['n2'],{x:0,y:3,z:0}).document.readOnly().groups.length,1);
 const result=insertTemplate(group,part.document,{x:0,y:2,z:0});
 assert.deepEqual(result.document.readOnly().groups[1].members,result.ids);
 assert.equal(result.document.getEdges().length,7);
 assert.deepEqual(insertTemplate(LogicDocument.create(),part.document,{x:0,y:0,z:0}).document.readOnly().groups[0].members,['n1','n2','n3']);
 const raw=group.snapshot();
 raw.texts.push({position:{x:12,y:0,z:0},initial:'orphan'});
 raw.connections[1].controllers.push({id:'outside',position:{x:19,y:0,z:0}});
 const isolated=extractGroup(new LogicDocument(raw),0);
 assert.equal(isolated.boundary,4);assert(!isolated.document.readOnly().texts.some(t=>t.initial==='orphan'));
});
test('tree, annotations, fold, selection editing and file reuse work together',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  await t.open(fixture());click('clear-selection');assert($('group-selection').disabled);
  const panel=$('diagram'),node=id=>panel.querySelector('[data-block-id='+id+']');
  for(const id of members)event(node(id),'pointerdown',{button:0,ctrlKey:true});
  t.key('g',{ctrlKey:true});assert($('group-dialog').open);
  $('group-name').value='  ';click('group-apply');assert.match($('group-error').textContent,/name/);
  $('group-name').value='Storage';$('group-note').value='Keep output stable';click('group-apply');
  assert.equal($('group-tree').querySelectorAll('[data-member]').length,3);
  assert.match(panel.querySelector('[data-group-frame]').textContent,/Keep output stable/);
  const tree=selector=>$('group-tree').querySelector(selector);
  tree('[data-member=n2]').click();assert.equal($('inspector-reference').value,'CLK2');
  tree('[data-pick]').click();assert.equal($('selection-count').textContent,'3 selected');
  tree('[data-fold]').click();assert(!node('n3'));
  t.key('Enter',{},panel.querySelector('[data-group-title]'));assert(node('n3'));
  event(panel.querySelector('[data-group-title]'),'click');assert(!node('n3'));
  tree('[data-member=n3]').click();assert(node('n3'));assert.equal($('inspector-reference').value,'DISP3');
  tree('[data-settings]').click();assert.equal($('group-note').value,'Keep output stable');
  assert.match($('group-summary').textContent,/3 boundary/);
  click('group-export');await t.flush();
  const part=await t.downloads.at(-1).text();assert.equal(readProject(part).blockCount,3);
  click('group-close');click('insert-circuit');
  const load=async file=>{Object.defineProperty($('circuit-file'),'files',{configurable:true,value:[file]});event('circuit-file','change');await t.flush();};
  await load({name:'Storage.json',size:part.length,text:async()=>part});
  assert($('preview-dialog').open);click('preview-insert');assert.equal($('block-count').textContent,'8');
  assert.equal($('group-tree').querySelectorAll('[data-pick]').length,2);
  click('undo');assert.equal($('block-count').textContent,'5');
  tree('[data-settings]').click();$('group-name').value='New';click('group-apply');
  assert.match($('group-tree').textContent,/New/);
  tree('[data-settings]').click();click('group-remove');assert(!$('group-tree').children.length);
  assert.equal($('block-count').textContent,'5');
  click('undo');event(node('n3'),'contextmenu',{});const menu=label=>[...$('native-context-menu').children].find(b=>b.textContent===label).click();
  menu('Edit group…');click('group-close');
  event(node('n1'),'contextmenu',{});menu('Create group…');click('group-close');
  click('group-selection');click('group-close');
  await t.view('layer');tree('[data-pick]').click();assert(document.querySelector('[data-view=schematic].selected'));
 }finally{t.close();}
});
test('folded interfaces represent distinct groups, external endpoints and long notes without fake membership',()=>{
 const d=fixture(),raw=d.snapshot();
 raw.connections[1].controllers.push({id:'outside',position:{x:-7,y:-7,z:-7}});
 const a=defineGroup(new LogicDocument(raw),['n1','n2'],{...settings,name:'Long group '.repeat(6),note:'Detail '.repeat(45),collapsed:true});
 const b=defineGroup(a,['n3','n4'],{...settings,collapsed:true});
 const svg=exportSchematicSvg(b);
 assert.equal((svg.match(/data-group-frame=/g)??[]).length,2);
 assert(svg.includes('…'));assert.match(svg,/data-edge-id="outside"/);
 assert(!svg.includes('data-block-id="n1"'));
});
test('replace membership, select a folded circuit, and use an empty annotation without losing the open tree',async()=>{
 const t=await appFixture();try{
  const {click,$}=t;
  await t.open(defineGroup(fixture(),members,{...settings,note:'',collapsed:true}));
  const tree=selector=>$('group-tree').querySelector(selector);
  tree('details').open=true;tree('[data-pick]').click();
  assert.equal($('selection-count').textContent,'3 selected');
  assert($('diagram').querySelector('[data-block-id=n3]'));
  assert(tree('details').open);
  tree('[data-member=n2]').click();tree('[data-settings]').click();click('group-replace');
  assert.equal(tree('details').querySelectorAll('[data-member]').length,1);
  assert(!tree('p'));assert(tree('details').open);
  click('clear-selection');tree('[data-settings]').click();assert($('group-replace').disabled);click('group-close');
 }finally{t.close();}
});
test('a group caption reserves a channel even if a direct line used to cross it',()=>{
 let d=LogicDocument.create();
 for(const [x,y] of [[0,0],[650,0],[290,60]])d=d.addBlock({x:d.blockCount,y:0,z:0},407).updateBlock('n'+(d.blockCount+1),{layout:{x,y}});
 d=d.connect('n1','n2');
 const session={};exportSchematicSvg(d,session);
 const svg=exportSchematicSvg(defineGroup(d,['n3'],settings),session);
 const cells=JSON.parse(svg.match(/data-cells="([^"]+)"/)[1].replaceAll('&quot;','"'));
 assert(cells.length>2);
 for(let i=1;i<cells.length;i++){
  const a=cells[i-1],b=cells[i];
  assert(Math.max(a.x,b.x)<=280||Math.min(a.x,b.x)>=454||Math.max(a.y,b.y)<=24||Math.min(a.y,b.y)>=55);
 }
});
test('frame margins round trip and internal fixed routes follow only group movement',()=>{
 const raw=fixture().snapshot(),padding={left:10,top:15,right:35,bottom:40};
 const pin={x:45,y:60};
 for(const c of raw.connections)c.controllers[0].waypoints=[pin];
 raw.connections[1].controllers[0].route=[pin,{x:58,y:60}];
 const d=new LogicDocument(raw),g=defineGroup(d,members,{...settings,padding});
 assert.deepEqual(readProject(writeProject(g)).readOnly().groups[0].padding,padding);
 assert.throws(()=>defineGroup(d,members,{...settings,padding:{...padding,left:-1}}),/margin/);
 assert.throws(()=>defineGroup(d,members,{...settings,padding:{...padding,right:10001}}),/margin/);
 assert.throws(()=>defineGroup(d,members,{...settings,padding:{}}),/margin/);
 const moved=moveGroup(g,0,{x:5,y:-10});
 assert.equal(simulationFingerprint(d),simulationFingerprint(moved));
 assert.deepEqual(moved.readOnly().connections[0].controllers[0].waypoints,[pin]);
 assert.deepEqual(moved.readOnly().connections[1].controllers[0].route,[{x:50,y:50},{x:63,y:50}]);
 assert.deepEqual(moved.readOnly().connections[2].controllers[0].waypoints,[{x:50,y:50}]);
 assert.deepEqual(moved.block('n1'),d.block('n1'));
 assert.equal(moved.block('n2').layout.x,d.block('n2').layout.x+5);
 assert(!exportSchematicSvg(moved).includes('data-frame-grip'));
});
test('resize, move, fit and cancel directly on schematic frames',async()=>{
 const t=await appFixture();try{
  const {event,$,key}=t,panel=$('diagram'),grip=k=>panel.querySelector('[data-frame-grip='+k+']');
  const g=defineGroup(fixture(),members,settings);
  await t.open(g);
  $('snap-step').value='10';
  const pointer=(type,x=0,y=0,id=1,target=panel,options={})=>event(target,'pointer'+type,{pointerId:id,button:0,clientX:x,clientY:y,...options});
  const down=k=>pointer('down',0,0,1,grip(k));
  const rect=()=>panel.querySelector('[data-group-frame] rect'),width=()=>Number(rect().getAttribute('width'));
  const start=width();
  pointer('down',0,0,1,grip('se'),{button:2});
  down('se');down('nw');pointer('move',20,30,2);pointer('up',0,0,2);
  pointer('move',36,24);pointer('up');await t.flush();
  assert.equal(width(),start+40);
  down('nw');pointer('move',-12,-7,1,panel,{altKey:true});pointer('up');await t.flush();
  assert.equal(width(),start+52);
  down('sw');pointer('move',80,70);key('Escape');pointer('up');assert.equal(width(),start+52);
  down('ne');pointer('move',100,20);pointer('cancel');assert.equal(width(),start+52);
  down('se');pointer('up');
  key('Tab',{},grip('se'));key('ArrowLeft',{},grip('sw'));await t.flush();
  key('ArrowUp',{},grip('ne'));await t.flush();
  key('ArrowDown',{altKey:true},grip('se'));await t.flush();
  assert.equal(width(),start+62);
  key('Home',{},grip('move'));await t.flush();assert.equal(width(),start);
  key('ArrowLeft',{},grip('se'));await t.flush();assert.equal(width(),start);
  down('move');pointer('move',16,33);pointer('up');await t.flush();
  key('ArrowRight',{},grip('move'));await t.flush();
  const saved=await t.project();
  assert.equal(saved.blocks[1].layout.x,g.block('n2').layout.x+30);
  assert.equal(saved.blocks[1].layout.y,g.block('n2').layout.y+30);
  $('snap-step').value='0';
  key('ArrowDown',{},grip('move'));await t.flush();
  assert.equal((await t.project()).blocks[1].layout.y,g.block('n2').layout.y+31);
  down('move');pointer('move',0,0);pointer('up');
  down('move');pointer('move',50,50);t.click('undo');pointer('up');await t.flush();
  assert.equal((await t.project()).blocks[1].layout.x,g.block('n2').layout.x+30);
  const locked=g.snapshot();locked.blocks[1].locked=true;await t.open(new LogicDocument(locked));
  key('ArrowRight',{},grip('move'));await t.flush();
  assert.deepEqual((await t.project()).blocks,locked.blocks);
 }finally{t.close();}
});
test('keep keyboard focus through worker routing and avoid extra grips on refresh',async()=>{
 const t=await appFixture();try{
  let doc=fixture();
  for(let x=5;x<12;x++)doc=doc.addBlock({x,y:0,z:0},407);
  await t.open(defineGroup(doc,members,settings));
  const panel=t.$('diagram');
  const grip=()=>panel.querySelector('[data-frame-grip=se]');
  const {installFrames}=await import('../web/frame-edit.js');
  const preview=panel.cloneNode(true);installFrames({},preview)();
  assert.equal(preview.querySelectorAll('[data-frame-grip]').length,5);
  t.key('ArrowRight',{},grip());await t.flush();
  assert.equal(panel.ownerDocument.activeElement,grip());
  t.click('fit');t.click('clear-selection');await t.flush();
  assert.equal(panel.querySelectorAll('[data-frame-grip]').length,5);
 }finally{t.close();}
});
