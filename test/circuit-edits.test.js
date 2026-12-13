/** @fileoverview Regression tests for atomic multi-block authoring operations. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,CommandHistory,moveBlocks,moveSymbols,duplicateBlocks,removeBlocks,resizeVolume,connectedBlocks,inspectPlacement,simulationDemo,simulationFingerprint,SmtplAdapter} from '../src/index.js';
import {syntheticPort} from './helpers.js';

function fullFixture(){
 const base=LogicDocument.create('Selection').addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},479).addBlock({x:3,y:0,z:0},405)
 .connect('n1','n2').connect('n3','n1').setInitialText('n2','A\0é😀');
 const data=base.snapshot(),p={x:1,y:0,z:0};
 data.filters=[{position:p,entries:[{type:5,count:17}]}];data.fillUpFilters=[{position:p,entries:[{type:6,count:23}]}];
 data.production=[{position:p,type:7}];data.productionLimits=[{position:p,limit:19}];
 data.texts.push({position:{x:10,y:0,z:0},initial:'orphan'});
 return new LogicDocument(data);
}
const delta={x:0,y:0,z:5};
test('group translation moves into cells vacated by the same selection atomically',()=>{
 const before=fullFixture(),after=moveBlocks(before,['n1','n2'],{x:1,y:0,z:0});
 assert.deepEqual(after.block('n1').position,{x:1,y:0,z:0});assert.deepEqual(after.block('n2').position,{x:2,y:0,z:0});
 assert.equal(before.block('n1').position.x,0);assert.equal(after.initialText('n2'),'A\0é😀');
 const s=after.snapshot();for(const key of ['filters','fillUpFilters','production','productionLimits']) assert.equal(s[key][0].position.x,2);
 assert.equal(s.texts[1].position.x,10);assert.equal(after.getEdges()[0].controller.x,1);assert.equal(after.getEdges()[0].target.x,2);
 assert.equal(after.getEdges()[1].target.x,1);assert.equal(after.getEdges()[1].controller.x,3);
 assert.deepEqual(after.block('n2').layout,before.block('n2').layout);
});
test('group movement fails atomically on an occupied destination or orphan metadata',()=>{
 const d=fullFixture(),h=new CommandHistory(d),bytes=JSON.stringify(d.snapshot());
 assert.throws(()=>h.execute('bad move',v=>moveBlocks(v,['n1','n2'],{x:2,y:0,z:0})),{code:'E_CONFLICT'});
 assert.equal(JSON.stringify(h.document.snapshot()),bytes);assert.equal(h.canUndo,false);
 assert.throws(()=>moveBlocks(d,['n1'],{x:10,y:0,z:0}),{code:'E_CONFLICT'});
});
test('both directions of external edges are remapped while remote coordinates are preserved',()=>{
 let data=fullFixture().snapshot();data.connections.push({id:'external-in',target:{x:0,y:0,z:0},controllers:[{id:'outside1',position:{x:30,y:0,z:0}}]});
 data.connections.push({id:'external-out',target:{x:30,y:0,z:0},controllers:[{id:'outside2',position:{x:1,y:0,z:0}}]});
 const d=moveBlocks(new LogicDocument(data),['n1','n2'],delta),edges=d.getEdges();
 assert.equal(edges.at(-2).controller.x,30);assert.equal(edges.at(-2).target.z,5);
 assert.equal(edges.at(-1).target.x,30);assert.equal(edges.at(-1).controller.z,5);
 assert.equal(inspectPlacement(d,{x:30,y:0,z:0}).valid,false);
});
test('invalid selections and displacements are rejected without coercion',()=>{
 const d=fullFixture();for(const ids of [[],['n1','n1'],['missing'],null]) assert.throws(()=>moveBlocks(d,ids,delta));
 for(const p of [{x:1.2,y:0,z:0},{x:0,y:0,z:32768}])assert.throws(()=>moveBlocks(d,['n1'],p));
 assert.equal(moveBlocks(d,['n1'],{x:0,y:0,z:0}),d);
 assert.equal(inspectPlacement(null,{x:0,y:0,z:0}).valid,false);
 assert.equal(inspectPlacement(d,{x:5,y:0,z:0}).valid,true);
 assert.equal(inspectPlacement(d,{x:0,y:0,z:0}).valid,false);
 assert.equal(inspectPlacement(d,{x:NaN,y:0,z:0}).valid,false);
});
test('duplicate copies every initial metadata field and internal links, never boundary links',()=>{
 const d=fullFixture(),out=duplicateBlocks(d,['n2','n1'],delta),s=out.document.snapshot();
 assert.equal(out.ids.length,2);assert.equal(out.omittedBoundaryLinks,1);
 assert.equal(out.document.block(out.ids[0]).type,405);assert.equal(out.document.block(out.ids[1]).type,479);
 assert.equal(out.document.initialText(out.ids[1]),'A\0é😀');assert.equal(s.texts.length,3);
 for(const key of ['filters','fillUpFilters','production','productionLimits']){assert.equal(s[key].length,2);assert.equal(s[key][1].position.z,5);}
 const edges=out.document.getEdges();assert.equal(edges.length,3);assert.equal(edges[2].controllerId,out.ids[0]);assert.equal(edges[2].targetId,out.ids[1]);
 assert.notEqual(edges[0].id,edges[2].id);assert.equal(out.document.block(out.ids[1]).active,d.block('n2').active);
 assert.equal(d.blockCount,3);
 s.texts[0].initial='mutated';assert.equal(d.initialText('n2'),'A\0é😀');
});
test('copy counts outgoing boundary links and empty native groups without inventing connections',()=>{
 const d=fullFixture(),out=duplicateBlocks(d,['n3'],delta);assert.equal(out.omittedBoundaryLinks,1);assert.equal(out.document.getEdges().length,d.getEdges().length);
 const data=d.snapshot();data.connections.push({id:'empty-group',target:{x:1,y:0,z:0},controllers:[]});
 const after=duplicateBlocks(new LogicDocument(data),['n2'],delta).document;
 assert.equal(after.snapshot().connections.filter(g=>g.target.z===5).length,2);
});
test('copy retains absent versus empty text and never takes runtime text',()=>{
 let d=LogicDocument.create().addBlock({x:0,y:0,z:0},479).addBlock({x:1,y:0,z:0},479).setInitialText('n2','');
 const out=duplicateBlocks(d,['n1','n2'],delta);
 assert.equal(out.document.initialText(out.ids[0]),null);assert.equal(out.document.initialText(out.ids[1]),'');
});
test('copy allocates IDs despite a stale counter and keeps frame/layer geometry intact',()=>{
 const data=fullFixture().snapshot();data.nextId=1;data.blocks[1].orientation=5;data.blocks[1].hp=73;
 const d=new LogicDocument(data),out=duplicateBlocks(d,['n1','n2'],delta,{layoutOffset:{x:300,y:200}});
 assert.ok(out.ids.every(id=>!d.snapshot().blocks.some(b=>b.id===id)));assert.equal(out.document.block(out.ids[1]).orientation,5);
 assert.equal(out.document.block(out.ids[1]).hp,73);assert.equal(out.document.block(out.ids[0]).layout.x,300);
 assert.throws(()=>duplicateBlocks(d,['n1'],{x:0,y:0,z:0}),{code:'E_CONFLICT'});
 data.nextId=Number.MAX_SAFE_INTEGER-1;assert.throws(()=>duplicateBlocks(new LogicDocument(data),['n1'],delta),{code:'E_RANGE'});
});
test('layout-only multi-drag keeps the simulation fingerprint unchanged',()=>{
 const d=fullFixture(),after=moveSymbols(d,['n1','n2'],{x:30,y:-40});
 assert.equal(simulationFingerprint(after),simulationFingerprint(d));assert.equal(after.block('n1').layout.x,30);
 assert.equal(after.block('n3').layout.x,d.block('n3').layout.x);assert.equal(moveSymbols(d,['n1'],{x:0,y:0}),d);
 assert.throws(()=>moveSymbols(d,['n1'],{x:NaN,y:0}));assert.throws(()=>moveSymbols(d,['n2'],{x:1e7,y:0}));
});
test('group deletion preserves unrelated metadata and surviving empty groups',()=>{
 const d=fullFixture(),after=removeBlocks(d,['n1','n2']),s=after.snapshot();assert.equal(after.blockCount,1);assert.equal(s.texts.length,1);assert.equal(s.texts[0].initial,'orphan');assert.equal(after.getEdges().length,0);
 for(const key of ['filters','fillUpFilters','production','productionLimits'])assert.deepEqual(s[key],[]);
 assert.equal(d.blockCount,3);
});
test('all multi-block commands undo/redo as one transaction',()=>{
 const d=fullFixture(),h=new CommandHistory(d);h.execute('Copy',v=>duplicateBlocks(v,['n1','n2'],delta).document);
 assert.equal(h.document.blockCount,5);h.undo();assert.deepEqual(h.document.snapshot(),d.snapshot());h.redo();assert.equal(h.document.blockCount,5);
 h.execute('Move',v=>moveBlocks(v,['n1','n2'],{x:0,y:2,z:0}));h.undo();assert.equal(h.document.block('n1').position.y,0);
});
test('volume resizing retains origin, rejects clipping and integer overflow',()=>{
 const d=fullFixture(),s=d.snapshot();s.bounds.min.x=100;s.bounds.max.x=131;
 const base=new LogicDocument(s),out=resizeVolume(base,{x:8,y:10,z:16});assert.equal(out.snapshot().bounds.min.x,100);assert.equal(out.snapshot().bounds.max.x,107);assert.deepEqual(out.block('n2'),d.block('n2'));
 assert.throws(()=>resizeVolume(d,{x:3,y:10,z:16}),{code:'E_RANGE'});
 assert.throws(()=>resizeVolume(d,{x:32,y:0,z:16}));assert.throws(()=>resizeVolume(d,{x:32769,y:1,z:1}));
 s.bounds.min.x=2147483640;s.bounds.max.x=2147483647;assert.throws(()=>resizeVolume(new LogicDocument(s),{x:32,y:10,z:16}));
});
test('component selection includes source Display adjacency but not unrelated blocks',()=>{
 const d=simulationDemo().addBlock({x:20,y:0,z:0},405);
 assert.equal(connectedBlocks(d,'n1').length,9);assert.ok(connectedBlocks(d,'n4').includes('n2'));
 const last=d.snapshot().blocks.at(-1).id;assert.deepEqual(connectedBlocks(d,last),[last]);
 assert.throws(()=>connectedBlocks(d,'bad'));
});
test('a duplicated component reproduces its resolved Display transfer dependencies',()=>{
 const d=simulationDemo(),ids=connectedBlocks(d,'n1'),out=duplicateBlocks(d,ids,delta);
 assert.equal(out.omittedBoundaryLinks,0);assert.equal(connectedBlocks(out.document,out.ids[0]).length,9);
});
test('rectangular arrays reserve every destination and isolate copies and metadata',()=>{
 const source=fullFixture().updateBlock('n1',{label:'INPUT'}),before=source.snapshot();
 const options={copies:2,rows:2,rowOffset:{x:-5,y:1,z:0},resetLabels:true};
 const out=duplicateBlocks(source,['n1','n2'],delta,options);
 assert.equal(out.ids.length,10);assert.equal(out.omittedBoundaryLinks,1);
 assert.equal(out.document.getEdges().length,7);
 for(let i=0;i<5;i++){
  const [a,b]=out.ids.slice(2*i,2*i+2);
  assert.equal(out.document.block(a).label,'');assert.equal(out.document.initialText(b),'A\0é😀');
  assert.equal(out.document.getEdges()[2+i].controllerId,a);assert.equal(out.document.getEdges()[2+i].targetId,b);
 }
 assert.deepEqual(out.document.block(out.ids.at(-1)).position,{x:-4,y:1,z:10});
 assert.equal(out.document.snapshot().filters.length,6);
 assert.throws(()=>duplicateBlocks(source,['n1'],delta,{copies:0}),{code:'E_RANGE'});
 assert.throws(()=>duplicateBlocks(source,['n1'],delta,{copies:2,rows:2,rowOffset:delta}),{code:'E_CONFLICT'});
 assert.throws(()=>duplicateBlocks(source,['n1'],{x:5,y:0,z:0},{copies:2}),/metadata/);
 assert.throws(()=>duplicateBlocks(source,['n1'],{x:0,y:0,z:17000},{copies:2}),{code:'E_RANGE'});
 assert.deepEqual(source.snapshot(),before);
});
test('native transforms rotate anchors, internal and boundary links and metadata as one edit',async()=>{
 const {transformBlocks,dragValidator}=await import('../src/commands/CircuitEdits.js');
 const d=fullFixture(),ids=['n1','n2'],before=d.snapshot();
 const out=transformBlocks(d,ids,'n1','+y');
 assert.deepEqual(out.block('n2').position,{x:0,y:0,z:-1});assert.equal(out.block('n2').orientation,5);
 assert.equal(out.initialText('n2'),'A\0é😀');assert.equal(out.readOnly().filters[0].position.z,-1);
 assert.equal(out.getEdges()[0].target.z,-1);assert.equal(out.getEdges()[1].controller.x,3);
 assert.deepEqual(transformBlocks(out,ids,'n1','-y').snapshot(),before);
 assert.throws(()=>transformBlocks(d,['n2'],'n1','+y'),/pivot/i);
 assert.throws(()=>transformBlocks(d,ids,'n1','?z'),/transform/i);
 assert.throws(()=>transformBlocks(d,ids,'n1','mx',{x:3,y:0,z:0}),/occupied/);
 const validate=dragValidator(d,ids,'n1');assert(validate({x:1,y:0,z:0}));assert(!validate({x:2,y:0,z:0}));assert(!validate({x:9,y:0,z:0}));assert(!validate({x:32767,y:0,z:0}));
 assert.deepEqual(d.snapshot(),before);
});
test('all seven native styles round trip for every valid orientation and axis',async()=>{
 const {turnOrientation}=await import('../src/commands/NativeTransform.js');
 for(const [style,count] of [6,12,24,6,8,8,24].entries())for(let n=0;n<count;n++)for(const axis of 'xyz'){
  const turn=(value,op)=>turnOrientation(style,value,op+axis);
  assert.equal(turn(turn(n,'+'),'-'),n);assert.equal(turn(turn(n,'m'),'m'),n);
  assert.equal(turn(turn(turn(turn(n,'+'),'+'),'+'),'+'),n);
 }
 assert.equal(turnOrientation(6,13,'+y'),12);assert.equal(turnOrientation(6,13,'mx'),15);
 assert.equal(turnOrientation(6,13,'my'),9);assert.equal(turnOrientation(1,0,'+y'),1);
 assert.throws(()=>turnOrientation(7,0,'+z'),/style/i);assert.throws(()=>turnOrientation(0,6,'-x'),/orientation/i);
});
test('live catalogue takes precedence and Arkahys retains its directed rail cycle',async()=>{
 const {transformBlocks}=await import('../src/commands/CircuitEdits.js');
 const {defaultRailClock}=await import('../src/projects/DefaultRailClock.js');
 const {analyzeRailTopology}=await import('../src/simulation/RailAnalysis.js');
 const d=defaultRailClock(),ids=d.readOnly().blocks.map(b=>b.id),cycle=analyzeRailTopology(d).cycles;
 assert.equal(cycle.length,1);
 for(const op of ['+x','-x','+y','-y','+z','-z','mx','my','mz']){
  const out=transformBlocks(d,ids,ids[0],op);
  assert.deepEqual(analyzeRailTopology(out).cycles,cycle);
  assert.deepEqual(out.getEdges().map(e=>[e.controllerId,e.targetId]),d.getEdges().map(e=>[e.controllerId,e.targetId]));
 }
 const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
 const changed=transformBlocks(doc,['n1'],'n1','+y',{x:0,y:0,z:0},new Map([[405,{blockStyle:6}]]));
 assert.equal(changed.block('n1').orientation,23);
});
test('outline arrays follow the perimeter without allocating the interior',()=>{
 const d=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
 const frame=(copies,rows,outline=true)=>duplicateBlocks(d,['n1'],{x:1,y:0,z:0},{copies,rows,outline,rowOffset:{x:0,y:0,z:1}});
 for(const [w,h] of [[5,4],[2,5],[5,1],[3,3]]){
  const expected=[];
  for(let z=0;z<h;z++)for(let x=0;x<w;x++)if(!x||!z||x===w-1||z===h-1)expected.push({x,y:0,z});
  assert.deepEqual(frame(w-1,h).document.snapshot().blocks.map(b=>b.position),expected);
 }
 assert.throws(()=>frame(2,3,'true'),/outline/i);
 assert.throws(()=>frame(99999,99999),/budget/);
});
