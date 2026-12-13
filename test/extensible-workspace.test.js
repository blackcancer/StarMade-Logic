/** @fileoverview Free workspace edits retain identities and native export metadata. */
import test from 'node:test';import assert from 'node:assert/strict';
import {LogicDocument,moveBlocks,duplicateBlocks,inspectPlacement,SmtplAdapter} from '../src/index.js';
import {syntheticPort} from './helpers.js';

test('construction grows beyond original bounds and supports negative layers without resizing',()=>{
 const base=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},479).connect('n1','n2').setInitialText('n2','preserved');
 const moved=moveBlocks(base,['n1','n2'],{x:200,y:-5,z:64});assert.deepEqual(moved.block('n1').position,{x:200,y:-5,z:64});assert.deepEqual(moved.getEdges().map(e=>[e.controllerId,e.targetId]),[['n1','n2']]);assert.equal(moved.initialText('n2'),'preserved');
 const clone=duplicateBlocks(moved,['n1','n2'],{x:-250,y:0,z:0});assert.equal(clone.document.block(clone.ids[0]).position.x,-50);assert.equal(clone.document.initialText(clone.ids[1]),'preserved');assert(inspectPlacement(moved,{x:-1,y:-1,z:-1}).valid);
 assert.throws(()=>moved.addBlock({x:32768,y:0,z:0},405),{code:'E_RANGE'});assert.throws(()=>moved.moveBlock('n1',moved.block('n2').position),{code:'E_CONFLICT'});
 const original=moved.snapshot(),port=syntheticPort(),adapter=new SmtplAdapter(port.sdk),native=adapter.toTemplate(moved);assert.equal(native.minX,0);assert.equal(native.maxX,201);assert.equal(native.maxY,36);assert.equal(native.maxZ,64);assert.deepEqual(native.pieces.map(({x,y,z})=>({x,y,z})),original.blocks.map(b=>b.position));assert.deepEqual(adapter.fromTemplate(native).snapshot().texts,original.texts);assert.deepEqual(moved.snapshot(),original,'export leaves the authoring document unchanged');
});

test('expanding native clipboard bounds rejects signed 32-bit overflow without changing data',()=>{
 const data=LogicDocument.create().addBlock({x:1,y:0,z:0},405).snapshot();data.bounds.min.x=data.bounds.max.x=2147483647;const doc=new LogicDocument(data),adapter=new SmtplAdapter(syntheticPort().sdk);assert.throws(()=>adapter.toTemplate(doc),{code:'E_RANGE'});assert.deepEqual(doc.snapshot(),data);
});
