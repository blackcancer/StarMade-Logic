/** @fileoverview Native-source door collection contracts, without world-physics claims. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,LogicSimulator,analyzeCircuit,blockBehavior} from '../src/index.js';
import {DOOR_OUTPUTS,doorOutputCollections} from '../src/simulation/DoorOutputs.js';
const initial=()=>LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:3,y:0,z:0},122).addBlock({x:4,y:0,z:0},659).addBlock({x:5,y:0,z:0},589).addBlock({x:6,y:1,z:0},660).connect('n1','n2');

test('all forty installed door and forcefield variants have explicit receiving-only behavior',()=>{
 assert.equal(DOOR_OUTPUTS.length,40);assert.equal(blockBehavior(122).kind,'door');assert.equal(blockBehavior(1151).kind,'door');
 for(const entry of DOOR_OUTPUTS){assert.equal(blockBehavior(entry.type).supported,true);assert.throws(()=>{entry.name='changed';});}
 assert.throws(()=>DOOR_OUTPUTS.push({}));assert.equal(blockBehavior(999).supported,false);
});

test('mixed door variants join by all six faces while diagonal and disconnected doors stay independent',()=>{
 let doc=LogicDocument.create().addBlock({x:5,y:5,z:5},122);
 for(const [i,point]of [{x:1,y:0,z:0},{x:-1,y:0,z:0},{x:0,y:1,z:0},{x:0,y:-1,z:0},{x:0,y:0,z:1},{x:0,y:0,z:-1},{x:1,y:1,z:1},{x:8,y:0,z:0}].entries())doc=doc.addBlock({x:point.x+5,y:point.y+5,z:point.z+5},i%2?589:659);
 const groups=doorOutputCollections(doc);assert.equal(groups.size,9);assert.deepEqual([...groups.get('n1')].sort(),['n1','n2','n3','n4','n5','n6','n7']);assert.deepEqual(groups.get('n8'),['n8']);assert.deepEqual(groups.get('n9'),['n9']);
 assert.equal(doorOutputCollections(LogicDocument.create().addBlock({x:0,y:0,z:0},405)).size,0);
});

test('an activation opens or closes the complete collection through explicit non-delegating events',()=>{
 const doc=initial();assert.equal(analyzeCircuit(doc).canSimulate,true);const sim=new LogicSimulator(doc);
 sim.send('n1',true);sim.step();const accepted=sim.step();assert.equal(accepted.blockId,'n2');assert.equal(sim.state('n2').active,true);assert.equal(sim.state('n3').active,false);assert.equal(sim.pending,3);
 const updates=[];while(sim.pending)updates.push(sim.step());assert.deepEqual(updates.map(e=>[e.kind,e.blockId]),[['collection','n2'],['collection','n3'],['collection','n4']]);assert(updates.every(e=>e.sourceId==='n2'&&e.cause===accepted.event));
 for(const id of ['n2','n3','n4'])assert.equal(sim.state(id).active,true);assert.equal(sim.state('n5').active,false);
 sim.send('n1',false);sim.advance({maxEvents:100});for(const id of ['n1','n2','n3','n4','n5'])assert.equal(sim.state(id).active,false);
 assert.equal(doc.block('n2').active,false,'runtime changes never persist in the project');
});

test('repeating an unchanged door input still reconciles a mixed initial collection and can break on followers',()=>{
 const doc=initial().updateBlock('n2',{active:true});const sim=new LogicSimulator(doc);sim.send('n2',true);sim.step();assert.equal(sim.state('n3').active,false);
 sim.setBreakpoints(['n3']);const progress=sim.advance({maxEvents:100});assert.equal(progress.reason,'breakpoint');assert.equal(sim.state('n3').active,false);sim.step();assert.equal(sim.state('n3').active,true);
 sim.reset();assert.equal(sim.state('n2').active,true);assert.equal(sim.state('n3').active,false);
});

test('collection fan-out reserves capacity before any state write and never invents door output signals',()=>{
 const sim=new LogicSimulator(initial(),{maxPending:2});sim.send('n2',true);sim.step();assert.equal(sim.fault().code,'E_QUEUE_LIMIT');assert.equal(sim.state('n2').active,false);assert.equal(sim.pending,0);
 const bad=initial().connect('n2','n1');assert.equal(analyzeCircuit(bad).canSimulate,false);assert(analyzeCircuit(bad).diagnostics.some(d=>d.code==='E_OUTPUT_CONTROLLER'));
 const text=initial().addBlock({x:8,y:0,z:0},479).connect('n2','n8');const diagnostics=analyzeCircuit(text).diagnostics;assert(diagnostics.some(d=>d.code==='E_OUTPUT_CONTROLLER'));assert(!diagnostics.some(d=>d.code==='E_DISPLAY_SOURCE_MISSING'));
});
