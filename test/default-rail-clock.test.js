/** @fileoverview Default public rail-clock project and its initial signal rendering. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock,analyzeRailTopology,exportTimelineSvg,SimulationSession} from '../src/index.js';

test('default project opens the complete rail clock with a closed oriented route',()=>{
  const first=defaultRailClock(),second=defaultRailClock();
  assert.equal(first.name,'Rail clock');
  assert.equal(first.blockCount,22);
  assert.equal(first.getEdges().length,25);
  assert.deepEqual(analyzeRailTopology(first).cycles,[['n6','n7','n13','n12']]);
  assert.equal(first.snapshot().blocks.filter(block=>block.active).length,8);
  assert.notStrictEqual(first,second);
});

test('Signals view shows all 22 initial digital lanes and active delay/NOT states',()=>{
  const svg=exportTimelineSvg(defaultRailClock(),null);
  assert.equal((svg.match(/data-waveform="true"/g)??[]).length,22);
  assert.match(svg,/22 signals/);
  assert.match(svg,/Initial states only/);
  assert.match(svg,/CLK2: ON/);
  assert.match(svg,/RL6: OFF/);
});

test('manual rail preview dispatches each activation and enters the next rail before leaving the old rail',()=>{
  const session=new SimulationSession();
  let view=session.handle({op:'load',project:defaultRailClock().snapshot(),railPreview:true}).snapshot;
  assert.equal(view.status,'idle');assert.equal(view.railPreview,true);
  view=session.handle({op:'next'}).snapshot;
  assert.equal(view.railContactId,'n6');assert.equal(view.processed,1);
  assert.equal(view.states.find(state=>state.blockId==='n6').active,true);
  for(let i=0;i<100&&view.pending;i++)view=session.handle({op:'next'}).snapshot;
  assert.equal(view.pending,0);assert.equal(view.states.find(state=>state.blockId==='n21').active,true);
  view=session.handle({op:'next'}).snapshot;
  assert.equal(view.railContactId,'n7');
  assert.equal(view.states.find(state=>state.blockId==='n7').active,true);
  assert.equal(view.states.find(state=>state.blockId==='n6').active,true);
  view=session.handle({op:'next'}).snapshot;
  assert.equal(view.states.find(state=>state.blockId==='n6').active,false);
});
