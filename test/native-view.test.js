/** @fileoverview Native tube geometry and restored workbench regression tests. @module native-view-tests */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {nativeConnectionTube,drawsNativeConnection,exportTimelineSvg,simulationDemo,LogicSimulator} from '../src/index.js';

const origin={x:0,y:0,z:0};
const p=position=>({position});
const enabled={drawLogicConnection:true};

test('native tube has eight uncapped quad sides triangulated without curved routing',()=>{
  const data=nativeConnectionTube(origin,{x:0,y:0,z:5});
  assert.equal(data.positions.length,96);assert.equal(data.normals.length,96);assert.equal(data.uvs.length,64);assert.equal(data.indices.length,48);
  for(let i=0;i<32;i++){
    assert.ok([0,5].includes(data.positions[i*3+2]));
    assert.ok(Math.abs(Math.hypot(data.positions[i*3],data.positions[i*3+1])-.1)<1e-12);
  }
  assert.deepEqual(data.indices.slice(0,6),[0,1,2,0,2,3]);
});
test('axis-aligned and oblique native tube rings are perpendicular with constant radius',()=>{
  for(const end of [{x:5,y:0,z:0},{x:-5,y:0,z:0},{x:0,y:5,z:0},{x:0,y:-5,z:0},{x:0,y:0,z:-5},{x:3,y:4,z:5}]){
    const start={x:9,y:-3,z:2},target={x:start.x+end.x,y:start.y+end.y,z:start.z+end.z};
    const data=nativeConnectionTube(start,target);
    for(let i=0;i<32;i++){
      const at=i%4<2?start:target,offset=[data.positions[i*3]-at.x,data.positions[i*3+1]-at.y,data.positions[i*3+2]-at.z];
      assert.ok(Math.abs(Math.hypot(...offset)-.1)<1e-12);
      assert.ok(Math.abs(offset[0]*end.x+offset[1]*end.y+offset[2]*end.z)<1e-12);
    }
  }
});
test('coincident and nonfinite native connection endpoints are rejected',()=>{
  assert.throws(()=>nativeConnectionTube(origin,origin),RangeError);
  for(const value of [null,{}, {x:Infinity,y:0,z:0},{x:0,y:NaN,z:0},{x:'0',y:0,z:0}])assert.throws(()=>nativeConnectionTube(origin,value),TypeError);
});
test('native connections require both draw flags and nonadjacent existing endpoints',()=>{
  for(const point of [origin,{x:1,y:0,z:0},{x:0,y:1,z:0},{x:0,y:0,z:-1}])assert.equal(drawsNativeConnection(p(origin),p(point),enabled,enabled),false);
  const target=p({x:1,y:1,z:0});
  assert.equal(drawsNativeConnection(p(origin),target,enabled,enabled),true);
  for(const args of [[null,target,enabled,enabled],[p(origin),null,enabled,enabled],[p(origin),target,null,enabled],[p(origin),target,enabled,{drawLogicConnection:false}]])assert.equal(drawsNativeConnection(...args),false);
});
test('Symbols is absent from the user tab set while Native 3D is enabled',async()=>{
  const html=await readFile(new URL('../web/index.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/data-view="icons"|id="symbol-gallery"/);
  assert.match(html,/data-view="native"/);
  assert.doesNotMatch(html,/<button[^>]*data-view="native"[^>]*disabled/);
  assert.match(html,/webkitdirectory/);
});
test('Signals draws seven digital waveforms for the circuit, not Display boolean lanes',()=>{
  const svg=exportTimelineSvg(simulationDemo(),null);
  assert.equal((svg.match(/data-waveform="true"/g)||[]).length,7);
  assert.match(svg,/data-timeline="waveform"/);assert.match(svg,/not elapsed time/);
  assert.doesNotMatch(svg,/crispEdges|NaN|Infinity/);
});
test('each equal-time event remains distinct and trace gaps are explicitly unknown',()=>{
  const snapshot={states:[],trace:[{event:10,dispatchIndex:4,at:0,blockId:'n1',before:{active:false},after:{active:true}},{event:11,dispatchIndex:5,at:0,blockId:'n4',before:{active:true},after:{active:false}}],droppedTrace:3};
  const svg=exportTimelineSvg(simulationDemo(),snapshot);
  assert.match(svg,/#10/);assert.match(svg,/#11/);assert.match(svg,/data-unknown/);
  assert.match(svg,/retained baseline/);
});
