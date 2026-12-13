/** @fileoverview Authoring-model and runtime-isolation tests; no native behavior is simulated. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LogicDocument,CommandHistory,RuntimeState,LogicError,readProject,writeProject } from '../src/index.js';
import { integer,text,record,position,layout,array,modifiedUtfLength,MAX_BLOCKS,MAX_LINKS } from '../src/core/validation.js';
import { requireCondition } from '../src/core/LogicError.js';
import { fixture } from './helpers.js';

/**
 * @param {()=>unknown} operation Failing operation.
 * @param {string} code Expected domain error code.
 * @returns {void}
 */
function fails(operation,code) { assert.throws(operation,error => error instanceof LogicError && error.code === code); }

/**
 * @param {(data:object)=>void} mutate Snapshot mutation for a negative test.
 * @param {string} [code='E_FORMAT'] Expected error code.
 * @returns {void}
 */
function invalid(mutate,code='E_FORMAT') { const data=fixture().snapshot(); mutate(data); fails(()=>new LogicDocument(data),code); }

test('empty document defaults and snapshots never expose mutable internal data',()=>{
  const doc=LogicDocument.create(); assert.equal(doc.name,'Untitled circuit'); assert.equal(doc.blockCount,0);
  const snapshot=doc.snapshot(); snapshot.name='changed'; assert.equal(doc.name,'Untitled circuit');
  const f=fixture(); const block=f.block('n1'); block.position.x=30; assert.equal(f.block('n1').position.x,0);
  const at=f.blockAt({x:0,y:0,z:0}); at.label='changed'; assert.equal(f.block('n1').label,'');
  assert.equal(f.blockAt({x:30,y:0,z:0}),null); fails(()=>f.block('missing'),'E_NOT_FOUND');
});

test('native bounds do not offset relative block positions',()=>{
  const data=fixture().snapshot(); data.bounds={min:{x:100,y:200,z:300},max:{x:131,y:231,z:331}};
  const doc=new LogicDocument(data).moveBlock('n1',{x:5,y:0,z:0});
  assert.equal(doc.block('n1').position.x,5); assert.equal(doc.snapshot().bounds.min.x,100);
});

test('position move atomically remaps text, incoming/outgoing links and every inventory section',()=>{
  let data=fixture().connect('n2','n1').snapshot();
  for(const field of ['filters','fillUpFilters']) data[field]=[{position:{x:2,y:0,z:0},entries:[{type:5,count:11}]}];
  data.production=[{position:{x:2,y:0,z:0},type:7}]; data.productionLimits=[{position:{x:2,y:0,z:0},limit:80}];
  const original=new LogicDocument(data); const moved=original.moveBlock('n2',{x:3,y:1,z:0});
  assert.equal(moved.initialText('n2'),'Status: '); assert.equal(moved.getEdges()[0].targetId,'n2');
  assert.equal(moved.getEdges()[1].controllerId,'n2'); assert.deepEqual(moved.getEdges()[1].controller,{x:3,y:1,z:0});
  for(const field of ['texts','filters','production','productionLimits','fillUpFilters']) assert.deepEqual(moved.snapshot()[field][0].position,{x:3,y:1,z:0});
  assert.deepEqual(original.block('n2').position,{x:2,y:0,z:0});
  assert.equal(original.moveBlock('n2',{x:2,y:0,z:0}),original);
  fails(()=>original.moveBlock('n2',{x:0,y:0,z:0}),'E_CONFLICT');
  assert.equal(original.moveBlock('n2',{x:32,y:0,z:0}).block('n2').position.x,32);
  assert.equal(original.moveBlock('n2',{x:-1,y:0,z:0}).block('n2').position.x,-1);
});

test('moving into orphan metadata or an external endpoint is rejected without merging data',()=>{
  for (const mode of ['text','target','controller']) {
    const data=fixture().snapshot();
    if(mode==='text') data.texts.push({position:{x:8,y:0,z:0},initial:'orphan'});
    if(mode==='target') data.connections.push({id:'external-group',target:{x:8,y:0,z:0},controllers:[]});
    if(mode==='controller') data.connections[0].controllers.push({id:'external-edge',position:{x:8,y:0,z:0}});
    const doc=new LogicDocument(data); fails(()=>doc.moveBlock('n1',{x:8,y:0,z:0}),'E_CONFLICT');
  }
});

test('block and connection identities survive layouts; duplicate connects are no-ops; self-feedback is structural',()=>{
  const before=fixture(); const after=before.updateBlock('n1',{layout:{x:-20,y:50},label:'Input'});
  assert.deepEqual(before.getEdges(),after.getEdges()); assert.equal(after.block('n1').label,'Input');
  assert.equal(after.connect('n1','n2'),after); const loop=after.connect('n1','n1');
  assert.equal(loop.getEdges().length,2); assert.equal(loop.getEdges()[1].controllerId,loop.getEdges()[1].targetId);
  const removed=loop.disconnect(loop.getEdges()[0].id); assert.equal(removed.getEdges().length,1);
  assert.equal(removed.snapshot().connections[0].controllers.length,0);
  fails(()=>loop.disconnect('unknown'),'E_NOT_FOUND');
  fails(()=>loop.updateBlock('n1',{id:'override'}),'E_FORMAT');
});

test('ID allocation advances safely even when imported IDs overlap the counter',()=>{
  const data=fixture().snapshot(); data.nextId=1; const doc=new LogicDocument(data).addBlock({x:3,y:0,z:0},479);
  assert.equal(doc.snapshot().blocks.at(-1).id,'n5');
  invalid(data=>data.nextId=Number.MAX_SAFE_INTEGER,'E_RANGE');
  const extreme=fixture().snapshot(); extreme.nextId=Number.MAX_SAFE_INTEGER-1;
  fails(()=>new LogicDocument(extreme).addBlock({x:4,y:0,z:0},1),'E_RANGE');
});

test('deletion is explicit and cascades only attached records',()=>{
  const data=fixture().connect('n2','n1').snapshot();
  data.filters=[{position:{x:2,y:0,z:0},entries:[]}]; data.production=[{position:{x:12,y:0,z:0},type:5}];
  const doc=new LogicDocument(data).removeBlock('n2');
  assert.equal(doc.blockCount,1); assert.equal(doc.getEdges().length,0); assert.equal(doc.snapshot().texts.length,0);
  assert.equal(doc.snapshot().filters.length,0); assert.equal(doc.snapshot().production.length,1);
  assert.equal(doc.snapshot().connections.length,1);
});

test('text distinguishes absent from empty and preserves control characters and Unicode',()=>{
  let doc=fixture(); doc=doc.setInitialText('n2','\0中文😀\ud800'); assert.equal(doc.initialText('n2'),'\0中文😀\ud800');
  assert.equal(readProject(writeProject(doc)).initialText('n2'),doc.initialText('n2'));
  doc=doc.setInitialText('n2',''); assert.equal(doc.initialText('n2'),''); assert.equal(doc.snapshot().texts.length,1);
  doc=doc.setInitialText('n2',null); assert.equal(doc.initialText('n2'),null); assert.equal(doc.snapshot().texts.length,0);
  assert.deepEqual(doc.setInitialText('n2',null).snapshot(),doc.snapshot());
  fails(()=>doc.setInitialText('n2',1),'E_FORMAT');
});

test('external links, duplicate links and orphan sections are preserved and diagnosed',()=>{
  const data=fixture().snapshot(); data.connections[0].controllers.push({id:'duplicate',position:{x:0,y:0,z:0}});
  data.connections.push({id:'outside',target:{x:-3,y:0,z:0},controllers:[{id:'external',position:{x:5,y:0,z:0}}]});
  data.texts.push({position:{x:12,y:0,z:0},initial:'keep me'});
  const doc=new LogicDocument(data); assert.equal(doc.getEdges()[2].controllerId,null); assert.equal(doc.getEdges()[2].targetId,null);
  assert.deepEqual(doc.diagnostics().map(item=>item.code),['W_DUPLICATE_LINK','W_EXTERNAL_LINK','W_ORPHAN_METADATA']);
  assert.equal(doc.getEdges().length,3); assert.equal(fixture().diagnostics().length,0);
});

test('strict schema rejects unknown fields, duplicate IDs/positions and non-plain objects',()=>{
  invalid(data=>data.schemaVersion=2); invalid(data=>data.unknown=true); invalid(data=>data.blocks[0].unknown=true);
  invalid(data=>data.blocks[0].id=''); invalid(data=>data.blocks[0].id='</svg>'); invalid(data=>data.blocks[1].id='n1','E_CONFLICT');
  invalid(data=>data.blocks[1].position={x:0,y:0,z:0},'E_CONFLICT');
  invalid(data=>data.blocks[0].active=1); invalid(data=>data.blocks[0].type=8192,'E_RANGE');
  invalid(data=>data.blocks[0].hp=256,'E_RANGE'); invalid(data=>data.blocks[0].orientation=32,'E_RANGE');
  invalid(data=>data.blocks[0].extra=64,'E_RANGE'); invalid(data=>data.blocks[0].layout.x=Infinity,'E_RANGE');
  invalid(data=>data.bounds.min.x=100,'E_RANGE'); invalid(data=>data.bounds.min.x=2147483648,'E_RANGE');
  invalid(data=>data.texts.push({...data.texts[0]}),'E_CONFLICT');
  fails(()=>new LogicDocument(null),'E_FORMAT'); fails(()=>new LogicDocument([]),'E_FORMAT'); fails(()=>record(new Date(),[],'date'),'E_FORMAT');
  record(Object.create(null),[],'empty');
});

test('budgets are enforced before large duplicate arrays are traversed',()=>{
  invalid(data=>data.blocks=Array(MAX_BLOCKS+1).fill(null),'E_LIMIT');
  invalid(data=>data.connections=Array(MAX_LINKS+1).fill(null),'E_LIMIT');
  invalid(data=>data.connections[0].controllers=Array(MAX_LINKS+1).fill(null),'E_LIMIT');
  fails(()=>array(null,'array',1),'E_LIMIT');
});

test('scalar validators reject coercion and invalid numeric/coordinate states',()=>{
  for(const value of [NaN,Infinity,1.2,'2',undefined]) fails(()=>integer(value,'number',0,10),'E_RANGE');
  assert.equal(integer(10,'number',0,10),10); assert.equal(text('ok','field'),'ok');
  fails(()=>text(12,'field'),'E_FORMAT'); fails(()=>text('long','field',2),'E_FORMAT');
  fails(()=>position({x:32768,y:0,z:0}),'E_RANGE'); fails(()=>position({x:0,y:0,z:0,w:1}),'E_FORMAT');
  position({x:-32768,y:32767,z:0}); fails(()=>layout({x:1e8,y:0}),'E_RANGE');
  requireCondition(true,'E_TEST','unused'); const details={nested:{x:1}}; const error=new LogicError('E_TEST','test',details); details.nested.x=2;
  assert.equal(error.details.nested.x,1); assert.equal(error.name,'LogicError');
});

test('Java modified UTF length counts NUL and UTF-16 surrogate pairs correctly',()=>{
  assert.equal(modifiedUtfLength('A\0é中😀'),14); assert.equal(modifiedUtfLength(''),0);
});

test('project persistence round-trips every field and rejects malformed input',()=>{
  const doc=fixture(); assert.deepEqual(readProject('\uFEFF'+writeProject(doc)).snapshot(),doc.snapshot());
  fails(()=>readProject('{'),'E_FORMAT'); fails(()=>readProject({}),'E_FORMAT'); fails(()=>writeProject({}),'E_FORMAT');
  fails(()=>readProject('{"__proto__": {"polluted":true}}'),'E_FORMAT'); assert.equal({}.polluted,undefined);
});

test('history supports undo/redo, bounded stacks and content-based savepoints',()=>{
  const start=fixture(); const history=new CommandHistory(start,1);
  assert.equal(history.document,start); assert.equal(history.dirty,false); assert.equal(history.canUndo,false); assert.equal(history.canRedo,false); assert.equal(history.undoLabel,null);
  assert.equal(history.undo(),start); assert.equal(history.redo(),start);
  history.execute('Rename',doc=>doc.rename('A')); assert.equal(history.undoLabel,'Rename'); assert.equal(history.dirty,true);
  const saved=history.document; history.markSaved(); assert.equal(history.dirty,false);
  history.undo(); assert.equal(history.canRedo,true); assert.equal(history.dirty,true);
  history.redo(); assert.equal(history.document,saved); assert.equal(history.dirty,false);
  history.execute('Next',doc=>doc.rename('B')); history.undo(); assert.equal(history.document,saved); assert.equal(history.canUndo,false);
  history.execute('Branch',doc=>doc.rename('C')); assert.equal(history.canRedo,false);
  history.markSaved(saved); assert.equal(history.dirty,true);assert.equal(history.savepoint,saved);
});

test('history ignores no-ops, preserves redo for no-ops and rolls back failed transactions',()=>{
  const history=new CommandHistory(fixture()); history.execute('A',doc=>doc.rename('A')); history.undo();
  const unchanged=history.document; history.execute('noop',doc=>doc.rename('Fixture')); assert.equal(history.canRedo,true);
  assert.equal(history.document,unchanged);
  assert.throws(()=>history.execute('failure',doc=>{ doc.rename('Never committed'); throw new Error('failure'); }));
  assert.equal(history.document,unchanged); assert.equal(history.canRedo,true);
  fails(()=>history.execute('bad return',()=>({})),'E_FORMAT'); fails(()=>history.execute('bad callback',false),'E_FORMAT');
  fails(()=>history.markSaved({}),'E_FORMAT'); fails(()=>new CommandHistory({}),'E_FORMAT'); fails(()=>new CommandHistory(fixture(),0),'E_RANGE');
});

test('runtime storage never writes transient values back to initial authoring state',()=>{
  const doc=fixture(); const before=writeProject(doc); const runtime=new RuntimeState(doc);
  assert.deepEqual(runtime.get('n1'),{active:false,text:null});
  runtime.setActive('n1',true); runtime.setText('n2','RUNNING');
  assert.equal(runtime.get('n2').text,'RUNNING'); assert.equal(writeProject(doc),before);
  const detached=runtime.get('n2'); detached.text='leak'; assert.equal(runtime.get('n2').text,'RUNNING');
  runtime.setText('n2',null); assert.equal(runtime.get('n2').text,null);
  fails(()=>runtime.get('missing'),'E_NOT_FOUND'); fails(()=>runtime.setActive('n1',1),'E_FORMAT'); fails(()=>runtime.setText('n2',1),'E_FORMAT');
  fails(()=>runtime.reset({}),'E_FORMAT'); runtime.reset(doc); assert.equal(runtime.get('n2').text,'Status: '); assert.equal(runtime.get('n1').active,false);
});

test('adding a block cannot silently absorb preserved external links or orphan metadata',()=>{
  for(const section of ['text','external-controller','external-target']) {
    const data=LogicDocument.create().snapshot();
    if(section==='text') data.texts.push({position:{x:0,y:0,z:0},initial:'Orphan'});
    else data.connections.push({id:'orphan-group',target:{x:section==='external-target'?0:1,y:0,z:0},controllers:[{id:'orphan-edge',position:{x:section==='external-controller'?0:1,y:0,z:0}}]});
    const document=new LogicDocument(data);
    assert.throws(()=>document.addBlock({x:0,y:0,z:0},479),{code:'E_CONFLICT'});
    assert.equal(document.blockCount,0);
  }
});
