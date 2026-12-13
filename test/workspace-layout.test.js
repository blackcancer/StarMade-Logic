/** @fileoverview Panel placement, persistence, recovery and pointer interaction regressions. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {workbenchDOM} from './support/dom.mjs';
import {createWorkspaceLayout} from '../web/workspace-layout.js';

test('panels can be hidden, restored, floated and persist independently of circuit data',async()=>{
 const t=await workbenchDOM();try{
  const layout=createWorkspaceLayout(t.dom.window);const panel=document.querySelector('[data-dock-panel="inspector"]');
  document.querySelector('[data-panel-hide="inspector"]').click();assert.equal(panel.dataset.dockState,'hidden');
  document.querySelector('[data-panel-show="inspector"]').click();assert.equal(panel.dataset.dockState,'docked');
  document.querySelector('[data-panel-float="inspector"]').click();assert.equal(panel.dataset.dockState,'floating');
  assert.equal(JSON.parse(t.dom.window.localStorage.getItem('sml.workspace.v1')).inspector.mode,'floating');
  layout.reveal('inspector');assert.equal(panel.dataset.dockState,'floating');
  layout.restore();assert.equal(panel.dataset.dockState,'docked');
  assert.equal(document.querySelector('[data-panel-show="activity"]'),null);
 }finally{t.close();}
});

function pointer(t,node,name,data={}){const event=new t.dom.window.Event(name,{bubbles:true,cancelable:true});for(const [key,value]of Object.entries(data))Object.defineProperty(event,key,{value});node.dispatchEvent(event);return event;}
test('floating panels move, resize, stay on screen and dock through their title',async()=>{
 const t=await workbenchDOM();try{
  createWorkspaceLayout(t.dom.window);const panel=document.querySelector('[data-dock-panel="inspector"]'),head=panel.querySelector('[data-panel-handle]'),float=panel.querySelector('[data-panel-float]');head.setPointerCapture=()=>{};
  pointer(t,head,'pointerdown',{button:0});pointer(t,head,'pointermove',{clientX:0,clientY:0});pointer(t,head,'pointerup');
  pointer(t,float,'dblclick');assert.equal(panel.dataset.dockState,'docked');float.click();assert.equal(panel.dataset.dockState,'floating');
  pointer(t,head,'pointerdown',{button:1});pointer(t,float,'pointerdown',{button:0});
  const startX=parseInt(panel.style.getPropertyValue('--panel-x')),startY=parseInt(panel.style.getPropertyValue('--panel-y'));
  pointer(t,head,'pointerdown',{button:0,pointerId:1,clientX:150,clientY:160});pointer(t,head,'pointermove',{clientX:180,clientY:200});
  assert.equal(panel.style.getPropertyValue('--panel-x'),`${startX+30}px`);assert.equal(panel.style.getPropertyValue('--panel-y'),`${startY+40}px`);
  const other=document.querySelector('[data-dock-panel="library"] [data-panel-handle]');pointer(t,other,'pointermove',{clientX:99,clientY:99});
  panel.getBoundingClientRect=()=>({width:360,height:480});pointer(t,panel,'pointerup');assert.equal(panel.style.getPropertyValue('--panel-width'),'360px');
  pointer(t,head,'lostpointercapture');pointer(t,head,'pointermove',{clientX:99999,clientY:99999});assert.equal(panel.style.getPropertyValue('--panel-x'),`${startX+30}px`);
  pointer(t,head,'pointerdown',{button:0,pointerId:1,clientX:150,clientY:160});pointer(t,head,'pointermove',{clientX:99999,clientY:-9999});assert.equal(panel.style.getPropertyValue('--panel-y'),'8px');
  panel.getBoundingClientRect=()=>({width:360,height:0});pointer(t,panel,'pointerup');
  pointer(t,head,'dblclick');assert.equal(panel.dataset.dockState,'docked');
  const activity=document.querySelector('[data-dock-panel="library"]');activity.querySelector('[data-panel-float]').click();assert.equal(activity.dataset.dockState,'floating');
  Object.defineProperty(t.dom.window,'innerWidth',{value:240,configurable:true});Object.defineProperty(t.dom.window,'innerHeight',{value:200,configurable:true});t.dom.window.dispatchEvent(new t.dom.window.Event('resize'));assert.equal(activity.style.getPropertyValue('--panel-width'),'224px');
  t.$('restore-layout').click();assert.equal(activity.dataset.dockState,'docked');
 }finally{t.close();}
});
test('layout validates browser preferences and survives unavailable storage',async()=>{
 const seeds=['null','true','{bad',JSON.stringify({inspector:{mode:'floating',x:1,y:2,width:340,height:450},library:{mode:'arbitrary'}}),JSON.stringify({inspector:{mode:'hidden',x:1,y:2,width:'bad',height:450}})];
 for(const seed of seeds){const t=await workbenchDOM();try{t.dom.window.localStorage.setItem('sml.workspace.v1',seed);createWorkspaceLayout(t.dom.window);assert.equal(document.querySelector('[data-dock-panel="library"]').dataset.dockState,'docked');}finally{t.close();}}
 const t=await workbenchDOM();try{Object.defineProperty(t.dom.window,'localStorage',{get(){throw new Error('blocked');}});const layout=createWorkspaceLayout(t.dom.window);layout.reveal('inspector');assert.match(t.$('layout-status').textContent,/storage unavailable/);}finally{t.close();}
});
