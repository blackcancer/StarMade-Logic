/** @fileoverview Regression coverage for release-only viewport commands, not GPU rendering. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {ViewportGesture} from '../src/interaction/ViewportGesture.js';
const point=(button=0,x=10,y=10,id=1)=>({button,clientX:x,clientY:y,pointerId:id});
for(const button of [0,1,2])test(`stationary mouse button ${button} commits only on release`,()=>{
  const g=new ViewportGesture(),e={};assert.equal(g.pending,false);assert.equal(g.begin(point(button),e),true);
  assert.equal(g.pending,true);const result=g.end(point(button,11),e);assert.equal(result.button,button);
  assert.ok(Object.isFrozen(result));assert.equal(g.pending,false);assert.equal(g.end(point(),e),null);
});
test('an excursion and return is a drag, not a delete click',()=>{
  const g=new ViewportGesture();g.begin(point(2),0);g.move(point(2,30));g.move(point(2));assert.equal(g.end(point(2),0),null);
});
test('release displacement alone is enough to reject a drag',()=>{
  const g=new ViewportGesture();g.begin(point(),1);assert.equal(g.end(point(0,100),1),null);
});
test('new pointer cancels the pending gesture rather than starting a second edit',()=>{
  const g=new ViewportGesture();g.begin(point(),0);assert.equal(g.begin(point(0,10,10,2),0),false);assert.equal(g.end(point(),0),null);
});
test('mismatched pointer, button, or editing epoch never commits',()=>{
  for(const [end,epoch] of [[point(0,10,10,2),0],[point(2),0],[point(),1]]){
    const g=new ViewportGesture();g.begin(point(),0);assert.equal(g.end(end,epoch),null);
  }
});
test('cancel handles blur, wheel, pointer cancellation and hidden view paths',()=>{
  const g=new ViewportGesture();g.begin(point(2),0);g.cancel();g.cancel();g.move(point());assert.equal(g.end(point(2),0),null);
});
test('input is copied; unrelated movement does not change a pending click',()=>{
  const p=point();const g=new ViewportGesture();g.begin(p,0);p.clientX=300;g.move(point(0,100,100,2));assert.equal(g.end(point(),0).clientX,10);
});
test('threshold and malformed events are rejected without unsafe commands',()=>{
  for(const n of [-1,NaN,Infinity])assert.throws(()=>new ViewportGesture(n),RangeError);
  const g=new ViewportGesture(0);
  for(const p of [null,point(7),point(0,NaN),point(0,10,Infinity),point(0,0,0,NaN)])assert.equal(g.begin(p,0),false);
  g.begin(point(),0);g.move(point(0,NaN));assert.equal(g.end(point(),0),null);
  g.begin(point(),0);assert.equal(g.end(null,0),null);
});
