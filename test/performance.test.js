/** @fileoverview Immutable reads, placement indexes and retained waveform behavior. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,CommandHistory,inspectPlacement} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';

test('shared records cannot mutate the editor and previews follow undo, redo and delayed saves',()=>{
 const cell={x:1,y:0,z:0};
 const first=LogicDocument.create().addBlock(cell,405).addBlock({x:2,y:0,z:0},405).connect('n1','n2');
 const history=new CommandHistory(first);
 const shared=first.readOnly();
 assert.throws(()=>{shared.connections[0].controllers[0].position.x=5;},TypeError);
 assert.throws(()=>shared.blocks.pop(),TypeError);
 const copy=first.snapshot();copy.blocks[0].position.x=20;
 const edges=first.getEdges();edges[0].controller.x=20;
 assert.equal(first.getEdges()[0].controller.x,1);
 assert.equal(inspectPlacement(first,cell).valid,false);
 assert.equal(inspectPlacement(first,{...cell,x:3}).valid,true);
 history.execute('remove',doc=>doc.removeBlock('n1'));
 assert.equal(inspectPlacement(history.document,cell).valid,true);
 history.markSaved(first);assert(history.dirty);
 assert.equal(inspectPlacement(history.undo(),cell).valid,false);assert(!history.dirty);
 assert.equal(inspectPlacement(history.redo(),cell).valid,true);assert(history.dirty);
});

test('signal cursor reuses lanes and clears the active row at step zero',async()=>{
 const t=await appFixture();
 try{
  await t.flush();await t.view('timeline');
  const lane=t.$('diagram').querySelector('[data-signal-lane]');
  assert(lane);
  for(const n of [10,1,0]){
   t.$('sim-cursor').value=String(n);t.event('sim-cursor','input');
   assert.equal(t.$('diagram').querySelector('[data-signal-lane]'),lane);
   assert.equal(t.$('diagram').querySelector('[data-playback-cursor]').dataset.playbackCursor,String(n));
  }
  assert.equal(t.$('diagram').querySelector('[data-current-step]'),null);
  await t.view('layer');
  const cell=t.$('diagram').querySelector('[data-block-id]');
  const initial=cell.dataset.active;
  for(const n of [10,20,30,1,0]){
   t.$('sim-cursor').value=String(n);t.event('sim-cursor','input');
   assert.equal(t.$('diagram').querySelector('[data-block-id]'),cell);
  }
  assert.equal(cell.dataset.active,initial);
  const worker=t.workers.find(w=>w.analysis);
  const last=worker.analysis.snapshot();
  const frames=[{...last,states:[{blockId:cell.dataset.blockId,active:initial!=='true'}]},{...last,states:[]}];
  worker.handlers.message({data:{epoch:worker.last.epoch,frames,analysis:{status:'stable'}}});
  for(const n of [65,66]){
   t.$('sim-cursor').value=String(n);t.event('sim-cursor','input');
   assert.equal(cell.dataset.active,n===65?String(initial!=='true'):initial);
  }
 }finally{t.close();}
});

test('a cursor outside the last 500 events disappears and reappears on seeking back',async()=>{
 const t=await appFixture();
 try{
  await t.flush();
  const worker=t.workers.find(w=>w.analysis);
  const base=worker.analysis.snapshot();
  const frames=Array.from({length:510},(_,i)=>{
   const n=i+100;
   return {...base,processed:n,trace:[{...base.trace.at(-1),event:n,dispatchIndex:n}]};
  });
  worker.handlers.message({data:{epoch:worker.last.epoch,frames,analysis:{status:'stable'}}});
  await t.view('timeline');
  const seek=n=>{t.$('sim-cursor').value=String(n);t.event('sim-cursor','input');return t.$('diagram').querySelector('[data-playback-cursor]');};
  assert.equal(seek(574).dataset.playbackCursor,'609');
  assert.equal(seek(0),null);
  assert.equal(seek(573).dataset.playbackCursor,'608');
 }finally{t.close();}
});
