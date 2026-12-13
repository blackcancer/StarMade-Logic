/** @fileoverview Independent interaction contracts for direct native editing. */
import test from 'node:test';import assert from 'node:assert/strict';
import {BlockMoveGesture} from '../src/interaction/BlockMoveGesture.js';
import {selectionRelations,SELECTION_COLORS} from '../src/interaction/SelectionRelations.js';
const pointer=(x=0,y=0,shiftKey=false)=>({pointerId:1,button:0,clientX:x,clientY:y,shiftKey});
const block={id:'a',position:{x:2,y:3,z:4}};
const project=(event)=>({x:event.clientX/10,y:-event.clientY/10,z:event.clientY/10});
test('direct selection marks children once, never grandchildren; explicit selection wins',()=>{
 assert.deepEqual([...selectionRelations([{controllerId:'a',targetId:'b'},{controllerId:'a',targetId:'b'},{controllerId:'b',targetId:'c'}],['a'])],[['b','controlled'],['a','selected']]);
 assert.deepEqual([...selectionRelations([{controllerId:'a',targetId:'b'}],['a','b'])],[['b','selected'],['a','selected']]);
 assert.equal(selectionRelations([],[]).size,0);assert.deepEqual(SELECTION_COLORS,{selected:'#e69933',controlled:'#661ae6'});assert(Object.isFrozen(SELECTION_COLORS));
});
test('XZ drag rounds cells, accepts negatives and emits a single immutable move proposal',()=>{
 const drag=new BlockMoveGesture(block,pointer(),project,()=>true);
 assert.equal(drag.move(pointer(4)),false);assert.equal(drag.finish(pointer(4)),null);
 assert.equal(drag.move(pointer(36,21)),true);assert.deepEqual(drag.position,{x:6,y:3,z:6});
 assert.deepEqual(drag.finish(pointer(-40,-60)),{mode:'move',blockId:'a',position:{x:-2,y:3,z:-2}});
 assert.deepEqual(block.position,{x:2,y:3,z:4});assert.equal(drag.finish(pointer()),null);
});
test('Shift locks XZ, and toggling axes rebases without jumping',()=>{
 const drag=new BlockMoveGesture(block,pointer(0,0,true),project,()=>true);
 drag.move(pointer(100,-20,true));assert.deepEqual(drag.position,{x:2,y:5,z:4});
 assert.equal(drag.move(pointer(100,-20)),false);drag.move(pointer(120,-10));assert.deepEqual(drag.position,{x:4,y:5,z:5});
 assert.equal(drag.move(pointer(120,-10,true)),false);assert.deepEqual(drag.finish(pointer(120,0,true)).position,{x:4,y:4,z:5});
});
test('collisions, parallel projection, wrong pointers/buttons and nonfinite positions cannot commit',()=>{
 let projection=project,free=false;const drag=new BlockMoveGesture(block,pointer(),(...args)=>projection(...args),()=>free);
 assert.equal(drag.move({...pointer(30),pointerId:2}),false);assert.equal(drag.move(pointer(NaN)),false);assert.equal(drag.move(pointer(0,Infinity)),false);
 assert.equal(drag.finish({...pointer(30),pointerId:2}),null);assert.equal(drag.finish({...pointer(30),button:2}),null);
 assert.equal(drag.finish(pointer(30)),null);assert.equal(drag.valid,false);free=true;
 projection=()=>null;assert.equal(drag.move(pointer(40)),true);assert.equal(drag.finish(pointer(40)),null);
 projection=()=>({x:Infinity,y:0,z:0});assert.equal(drag.finish(pointer(40)),null);
 projection=project;assert(drag.finish(pointer(40)));
 const initiallyParallel=new BlockMoveGesture(block,pointer(),()=>null,()=>true);initiallyParallel.project=project;
 assert.equal(initiallyParallel.move(pointer(20)),false);assert.deepEqual(initiallyParallel.finish(pointer(30)).position,{x:3,y:3,z:4});
});
