/** @fileoverview Exercise the real worker entry points, protocol errors and unexpected failures. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock} from '../src/projects/DefaultRailClock.js';
import {SimulationSession} from '../src/simulation/SimulationSession.js';
test('schematic worker returns complete geometry or a serializable validation error',async()=>{
 const messages=[];globalThis.self={postMessage:value=>messages.push(value)};
 await import('../web/schematic-worker.js');
 self.onmessage({data:defaultRailClock().snapshot()});assert.equal((messages[0].svg.match(/data-wire="true"/g)??[]).length,25);
 self.onmessage({data:null});assert.match(messages[1].error,/document|object|format/i);delete globalThis.self;
});
test('simulation worker keeps request identity for missing data, domain and unexpected errors',async()=>{
 let handler;const messages=[];globalThis.self={postMessage:value=>messages.push(value),addEventListener:(name,fn)=>{assert.equal(name,'message');handler=fn;}};
 await import('../web/simulation-worker.js?protocol');
 handler({});assert(messages.at(-1).error.code);assert.equal(messages.at(-1).epoch,undefined);
 handler({data:{epoch:2,requestId:8,op:'load',project:defaultRailClock().snapshot(),railPreview:true}});assert.equal(messages.at(-1).epoch,2);assert.equal(messages.at(-1).snapshot.states.length,22);
 const original=SimulationSession.prototype.handle;try{SimulationSession.prototype.handle=()=>{throw new Error('unexpected failure');};handler({data:{epoch:3,requestId:9}});assert.deepEqual(messages.at(-1),{epoch:3,requestId:9,error:{code:'E_WORKER',message:'unexpected failure'}});}finally{SimulationSession.prototype.handle=original;delete globalThis.self;}
});
test('worker scopes reusable channels to the active editor session',async()=>{
 const messages=[];globalThis.self={postMessage:v=>messages.push(v)};
 await import('../web/schematic-worker.js?incremental');
 const clock=defaultRailClock(),project=clock.snapshot();
 const draw=session=>{self.onmessage({data:{op:'route',project,session}});return messages.at(-1).svg;};
 assert.match(draw(1),/data-reused-count="0"/);
 project.blocks[0].layout.y+=15;
 assert.match(draw(1),/data-reused-count="[1-9]/);
 assert.match(draw(2),/data-reused-count="0"/);
 delete globalThis.self;
});
