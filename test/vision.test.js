/** @fileoverview Screen colour preferences and non-colour cues must never modify the circuit. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {workbenchDOM} from './support/dom.mjs';
import {installVision,profiles} from '../web/vision.js';

test('colour modes cover routed nets, live layer states and unchanged authoring data',async()=>{
 const t=await appFixture();try{
  const {$,event,click}=t,panel=$('diagram'),set=value=>{$('vision').value=value;event('vision','change');};
  const before=await t.project(),wire=panel.querySelector('[data-wire]'),original=wire.getAttribute('stroke');
  const edge=wire.dataset.edgeId,arrow=panel.querySelector('[data-wire-arrow][data-edge-id="'+edge+'"]');
  assert.equal(document.body.dataset.vision,'standard');
  assert(!panel.querySelector('[data-vision-mark]'));
  for(const name of ['protanopia','deuteranopia','tritanopia','contrast']){
   set(name);
   assert.equal(document.body.dataset.vision,name);
   assert.equal(window.localStorage.getItem('sml.vision.v1'),name);
   assert(profiles[name].wires.includes(wire.style.getPropertyValue('--net-colour')));
   assert.equal(wire.style.getPropertyValue('--net-colour'),arrow.style.getPropertyValue('--net-colour'));
   assert.equal(wire.getAttribute('stroke'),original);
   assert.equal(panel.querySelectorAll('[data-vision-mark]').length,22);
   assert.equal($('vision-key').hidden,false);
  }
  event(wire,'pointerover');assert.equal(panel.querySelector('[data-wire-follow-overlay]').getAttribute('stroke'),wire.style.getPropertyValue('--net-colour'));
  event(wire,'pointerout');
  click('toggle-map');assert($('overview').querySelector('[data-map-net]'));
  await t.view('layer');assert.equal(panel.querySelectorAll('[data-vision-mark]').length,22);
  click('sim-step');await t.flush();
  assert.equal(panel.querySelectorAll('[data-vision-mark]').length,22);
  await t.view('timeline');assert(!panel.querySelector('[data-vision-mark]'));
  assert(panel.querySelector('[data-waveform]'));
  await t.view('schematic');set('standard');
  assert(!panel.querySelector('[data-vision-mark]'));assert($('vision-key').hidden);
  assert.equal(panel.querySelector('[data-wire]').style.getPropertyValue('--net-colour'),'');
  assert.deepEqual(await t.project(),before);
 }finally{t.close();}
});

test('screen preferences load known values only, preserve explicit cues and work without storage',async()=>{
 for(const mode of ['tritanopia','unknown',null]){
  const t=await workbenchDOM();try{
   if(mode)window.localStorage.setItem('sml.vision.v1',mode);
   else Object.defineProperty(window,'localStorage',{get(){throw Error('disabled');}});
   const panel=t.$('diagram');
   panel.innerHTML='<svg data-schematic=""><path data-wire-arrow="" data-edge-id="a"/><path data-wire="" data-edge-id="a" data-controller-id=""/><g data-cross-reference="" data-controller-id="n1"/><rect data-block-id="n1"/></svg>';
   let calls=0;
   const decorate=installVision(document,()=>calls++);
   assert.equal(t.$('vision').value,mode==='tritanopia'?mode:'standard');
   t.$('vision').value='contrast';t.$('vision').dispatchEvent(new Event('change'));
   decorate();decorate();
   assert.equal(calls,1);
   assert(panel.querySelector('[data-cross-reference]').style.getPropertyValue('--net-colour'));
   assert.equal(panel.querySelector('[data-wire-arrow]').style.getPropertyValue('--net-colour'),panel.querySelector('[data-wire]').style.getPropertyValue('--net-colour'));
   assert(!panel.querySelector('[data-vision-mark]'));
   if(!mode)assert.match(t.$('vision-note').textContent,/session/);
  }finally{t.close();}
 }
});

test('accessible colours have readable contrast against the NPC Creator canvas',()=>{
 const luminance=hex=>hex.slice(1).match(/../g).reduce((sum,p,i)=>{
  const c=parseInt(p,16)/255;
  return sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
 },0);
 for(const p of Object.values(profiles)){
  for(const c of [p.on,p.off,p.selected,p.controlled,...p.wires]){
   assert((luminance(c)+.05)/(luminance('#141921')+.05)>=4.5,c);
  }
 }
});
