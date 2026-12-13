/** @fileoverview Workspace commands, presentation and navigation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('command finder executes existing actions and persists pins and presentation',async()=>{
 const t=await appFixture();try{
  const {key,$,click,event}=t;
  key('P',{ctrlKey:true,shiftKey:true});assert($('finder').open);
  const search=value=>{$('finder-search').value=value;event('finder-search','input');};
  search('zzzz');assert.match($('finder-results').textContent,/No matches/);
  key('Enter',{},$('finder-search'));
  search('save project');$('finder-results').querySelector('[data-pin]').click();
  assert($('quick-access').querySelector('[data-run="save-project"]'));
  key('Enter',{},$('finder-search'));await t.flush();assert.equal(t.downloads.length,1);
  click('find-command');search('save project');$('finder-results').querySelector('[data-pin]').click();
  assert.equal($('quick-access').children.length,0);
  search('');key('ArrowDown',{},$('finder-search'));key('ArrowUp',{},$('finder-search'));key('x',{},$('finder-search'));
  click('finder-close');click('toggle-ribbon');assert(!$('ribbon').hidden);
  document.querySelector('[data-band="Navigate"]').click();
  document.querySelector('[data-band="Circuit"]').click();assert.match($('band-actions').textContent,/Select/);
  document.querySelector('[data-band="Circuit"]').click();assert($('ribbon').hidden);
  click('workspace-settings');for(const [id,value] of [['density','compact'],['type-size','15'],['icon-size','22']]){
   $(id).value=value;event(id,'change');
  }
  click('settings-close');assert.equal(document.body.dataset.density,'compact');
  assert.equal(JSON.parse(window.localStorage.getItem('sml.appearance.v1')).size,15);
 }finally{t.close();}
});

test('jump to placed blocks, focus and restore view positions without changing the model',async()=>{
 const t=await appFixture();try{
  const {key,$,click,event}=t;
  const before=await t.project();
  key('f',{ctrlKey:true});assert($('finder').open);
  $('finder-search').value='or18';event('finder-search','input');$('finder-results').querySelector('button').click();
  assert.equal($('inspector-reference').value,'OR18');
  key('f');click('zoom-in');$('diagram').scrollTo(42,33);
  await t.view('layer');await t.view('schematic');assert.equal($('diagram').scrollLeft,42);
  key('Tab');assert(document.body.classList.contains('panels-hidden'));key('Tab');
  assert(!key('Tab',{},$('search')).defaultPrevented);
  assert(!key('Tab',{},$('undo')).defaultPrevented);
  await t.view('native');key('f',{ctrlKey:true});key('Enter',{},$('finder-search'));await t.flush();
  assert.deepEqual(await t.project(),before);
 }finally{t.close();}
});

test('panel resizing, magnetic docking and workspace profiles',async()=>{
 const t=await appFixture();try{
  const {click,event,key,$}=t;
  for(const id of ['library','inspector']){
   const panel=document.querySelector('[data-dock-panel="'+id+'"]'),split=panel.querySelector('[role=separator]');
   key('ArrowRight',{},split);key('ArrowLeft',{},split);key('a',{},split);
   event(split,'pointermove');event(split,'pointerdown',{clientX:240,pointerId:1,button:0});
   event(split,'pointermove',{clientX:280,pointerId:1});event(split,'pointerup',{pointerId:1});
   assert.notEqual(split.getAttribute('aria-valuenow'),split.getAttribute('aria-valuemin'));
   event(split,'dblclick');assert.equal(+split.getAttribute('aria-valuenow'),id==='library'?220:264);
   panel.querySelector('[data-panel-float]').click();
   const title=panel.querySelector('[data-panel-handle]');
   event(title,'pointerdown',{button:0,clientX:140,clientY:120,pointerId:2});
   event(title,'pointermove',{clientX:id==='library'?5:window.innerWidth-4,clientY:200});
   assert.equal(document.body.dataset.snap,id);
   event(title,'pointerup',{pointerId:2});assert.equal(panel.dataset.dockState,'docked');
   assert(!document.body.dataset.snap);
  }
  click('workspace-settings');
  for(const name of ['design','simulation','construction','debug']){
   $('profile').value=name;event('profile','change');await t.flush();
   assert.equal(document.querySelector('[data-view].selected').dataset.view,{design:'schematic',simulation:'timeline',construction:'native',debug:'timeline'}[name]);
  }
  click('settings-close');
 }finally{t.close();}
});

test('focus waits for the worker and handles missing view targets',async()=>{
 const t=await appFixture({offline:false});try{
   const panel=t.$('diagram'),worker=t.workers.find(w=>w.url.includes('schematic'));
   worker.hold=true;
   const {defaultRailClock,exportSchematicSvg}=await import('../src/index.js');
   const model=defaultRailClock();await t.open(model);t.click('focus-selection');
   worker.onmessage({data:{svg:exportSchematicSvg(model)}});
   assert(panel.querySelector('.current'));
   await t.view('layer');
   const node=panel.querySelector('[data-block-id].current');node.remove();t.click('focus-selection');assert.match(t.$('message').textContent,/not visible/);
   await t.view('native');
   t.native.onAction({mode:'context',blockId:'n1',clientX:10,clientY:10});
   [...t.$('native-context-menu').children].find(b=>b.textContent==='Show in Schematic').click();
   assert(document.querySelector('[data-view=schematic].selected'));
 }finally{t.close();}
});

test('saved UI preferences are validated and restricted storage stays usable',async()=>{
 const {workbenchDOM}=await import('./support/dom.mjs');
 const {installRibbon}=await import('../web/command-ribbon.js');
 const {createWorkspaceLayout}=await import('../web/workspace-layout.js');
 for(const blocked of [true,false]){
  const t=await workbenchDOM();try{
   const win=t.dom.window,notes=[];
   win.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
   win.HTMLDialogElement.prototype.close=function(){this.open=false;};
   win.localStorage.setItem('sml.workspace.v1',JSON.stringify({library:{mode:'docked',x:2,y:3,width:300,height:400,dockWidth:245}}));
   createWorkspaceLayout(win);
   t.$('profile').dispatchEvent(new win.Event('change'));
   assert.equal(document.body.style.getPropertyValue('--library-size'),'245px');
   win.localStorage.setItem('sml.appearance.v1',JSON.stringify({density:'comfortable',size:15,icon:20,grid:25,band:'Navigate',pins:['fit','unknown'],open:true}));
   if(blocked)Object.defineProperty(win,'localStorage',{get(){throw new Error('blocked');}});
   installRibbon(win,{status:text=>notes.push(text),blocks:()=>Array.from({length:105},(_,i)=>({id:i,label:'block '+i}))});
   if(blocked)assert.match(notes[0],/session/);
   else{assert.equal(t.$('snap-step').value,'25');assert.equal(t.$('quick-access').children.length,1);assert.equal(document.body.dataset.density,'comfortable');}
   t.$('find-block').click();assert.equal(t.$('finder-results').children.length,100);
   t.$('finder-search').dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape'}));assert(!t.$('finder').open);
  }finally{t.close();}
 }
});

test('keyboard ribbon wraps and opens without moving playback, Ctrl or Cmd K locates blocks',async()=>{
 const t=await appFixture();try{
  const {key,$,click}=t;
  const tabs=[...$('ribbon-tabs').children],step=$('sim-cursor').value;
  tabs[0].focus();
  for(const [name,index] of [['ArrowLeft',2],['ArrowRight',0],['ArrowRight',1],['End',2],['Home',0]]){
   key(name,{},document.activeElement);
   assert.equal(document.activeElement.dataset.band,tabs[index].dataset.band);
   assert.equal(tabs[index].getAttribute('aria-pressed'),'true');
   assert(!$('ribbon').hidden);assert.equal($('sim-cursor').value,step);
  }
  for(const flags of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true}])key('ArrowRight',flags,tabs[0]);
  key('x',{},tabs[0]);assert.equal(tabs[0].getAttribute('aria-pressed'),'true');
  for(const flags of [{ctrlKey:true},{metaKey:true}]){
   key('k',flags);assert($('finder').open);assert.match($('finder-results').textContent,/OR18/);click('finder-close');
  }
  key('k',{ctrlKey:true,shiftKey:true});key('k',{ctrlKey:true,altKey:true});key('k',{ctrlKey:true},$('inspector-reference'));
  assert(!$('finder').open);
 }finally{t.close();}
});

test('VectorCraft tools have accessible names and preserve state without pictographic text',async()=>{
 const t=await appFixture();try{
  const {click,$}=t;
  for(const id of ['project-home','sim-run','sim-reset','probe-pin','toggle-ribbon','display-next','coach-close','edge-prev','measure-clear']){
   const control=$(id);
   assert(control.getAttribute('aria-label'),id);
   assert(control.querySelector('svg[data-vectorcraft][aria-hidden=true] path'),id);
   assert.equal(control.textContent.trim(),'');
  }
  click('toggle-ribbon');
  for(const button of $('band-actions').children){
   assert(button.querySelector('svg[data-vectorcraft]'),button.dataset.run);
   assert(button.textContent.trim());
  }
  click('find-command');
  const pin=$('finder-results').querySelector('[data-pin]');
  assert(pin.querySelector('[data-vectorcraft=pin]'));pin.click();
  assert($('finder-results').querySelector('[data-pin][aria-pressed=true]'));
  click('finder-close');
  await t.view('timeline');click('probe-pin');
  assert.equal($('probe-pin').getAttribute('aria-pressed'),'true');
  assert(!/[★☆⌨↺⤢⇤⇥↗●]/u.test(document.body.textContent));
 }finally{t.close();}
});
