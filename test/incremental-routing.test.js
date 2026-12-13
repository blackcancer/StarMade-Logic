/** @fileoverview Local routing and fixed path integrity. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,simulationFingerprint,writeProject,readProject,exportSchematicSvg,duplicateBlocks,insertTemplate} from '../src/index.js';
import {routeSchematicWires} from '../src/visual/SchematicRouting.js';
import {appFixture} from './support/app-fixture.mjs';

function pairs(){
 let d=LogicDocument.create();
 for(const [x,y] of [[0,0],[500,0],[0,300],[500,300]])d=d.addBlock({x:d.blockCount,y:0,z:0},407).updateBlock('n'+(d.blockCount+1),{layout:{x,y}});
 return d.connect('n1','n2').connect('n3','n4');
}
const draw=(d,session)=>routeSchematicWires(d.readOnly().blocks,d.getEdges(),120,72,session);
test('preserve free channels, invalidate moved terminals, foreign obstacles and changed fan leads',()=>{
 const d=pairs(),s={},first=draw(d,s),original=structuredClone(first),[one,two]=d.getEdges();
 first.routes[0].cells[0].x=-99;
 const moved=d.updateBlock('n4',{layout:{x:400,y:420}});
 const next=draw(moved,s);
 assert.deepEqual(s.reused,[one.id]);assert.deepEqual(next.routes[0],original.routes[0]);
 assert(!next.routes[1].unrouted);assert.notDeepEqual(next.routes[1].path,original.routes[1].path);
 const obstacle=moved.addBlock({x:4,y:0,z:0},407).updateBlock('n9',{layout:{x:210,y:0}});
 const around=draw(obstacle,s);
 assert.deepEqual(s.reused,[two.id]);assert(!around.routes[0].unrouted);assert(around.routes[0].cells.length>2);
 const fan=draw(obstacle.connect('n1','n4'),s);
 assert.deepEqual(s.reused,[]);assert.equal(fan.routes.length,3);
 assert.deepEqual(draw(d,s),original);assert.deepEqual(draw(d,{}),original);
 const via=draw(d.setWaypoints(one.id,[{x:170,y:-90}]),s);
 assert.deepEqual(s.reused,[two.id]);assert(via.routes.find(r=>r.edgeId===one.id).cells.some(p=>p.y===-90));
});
test('explicit paths survive save, duplicate and insertion, refuse invalid data and report physical conflicts',()=>{
 const d=pairs(),id=d.getEdges()[0].id,cells=draw(d).routes[0].cells;
 const fixed=d.setRoute(id,cells);
 assert.deepEqual(readProject(writeProject(fixed)).getEdges()[0].route,cells);
 assert.equal(simulationFingerprint(fixed),simulationFingerprint(d));
 assert.deepEqual(draw(fixed).routes[0].cells,cells);
 assert.throws(()=>d.setRoute('missing',cells),/Unknown/);
 for(const invalid of [[],[cells[0],cells[0]],[cells[0],{x:3,y:4}],Array(131).fill(cells[0])])assert.throws(()=>d.setRoute(id,invalid),/route/i);
 assert.match(exportSchematicSvg(fixed.updateBlock('n2',{layout:{x:480,y:30}})),/data-routing-error/);
 const covered=fixed.addBlock({x:4,y:0,z:0},407).updateBlock('n9',{layout:{x:230,y:0}});
 assert(draw(covered).routes.find(r=>r.edgeId===id).unrouted);
 assert(!draw(covered.setRoute(id,null)).routes.find(r=>r.edgeId===id).unrouted);
 const shifted=duplicateBlocks(fixed,['n1','n2'],{x:0,y:0,z:2});
 assert.deepEqual(shifted.document.getEdges().at(-1).route,cells.map(p=>({x:p.x+60,y:p.y+80})));
 const inserted=insertTemplate(d,fixed,{x:0,y:10,z:0});
 assert.deepEqual(inserted.document.getEdges().find(e=>e.route).route,cells.map(p=>({x:p.x+720,y:p.y})));
});
test('lock, shift a segment with preview, escape, unlock and recover via the diagnostic',async()=>{
 const t=await appFixture();
 try{
  const {click,event,$}=t,panel=$('diagram');
  await t.open(pairs());
  const menu=(label,x=240,y=41)=>{
   const path=panel.querySelector('[data-routing-error]')??panel.querySelector('[data-wire]');
   event(path,'contextmenu',{clientX:x,clientY:y});
   const button=[...$('native-context-menu').children].find(b=>b.textContent===label);
   assert(button,label);button.click();
  };
  const place=(x,y)=>event(panel,'pointerdown',{button:0,clientX:x,clientY:y,pointerId:6});
  menu('Lock route');assert(panel.querySelector('[data-route-locked]'));
  menu('Unlock route');assert(!panel.querySelector('[data-route-locked]'));
  menu('Move segment');event(panel,'pointermove',{clientX:240,clientY:120});
  assert(panel.querySelector('[data-segment-preview]'));t.key('Escape');assert(!panel.querySelector('[data-segment-preview]'));
  menu('Move segment');place(240,110);
  assert(panel.querySelector('[data-route-locked]'));assert.match(panel.querySelector('[data-wire]').getAttribute('d'),/ 110/);
  menu('Move segment',240,110);place(240,140);
  assert.match(panel.querySelector('[data-wire]').getAttribute('d'),/ 140/);
  menu('Move segment',116,80);place(180,80);
  assert.match(panel.querySelector('[data-wire]').getAttribute('d'),/180 /);
  click('undo');click('undo');click('undo');
  menu('Move segment');place(220,41);assert(!panel.querySelector('[data-route-locked]'));
  const d=pairs(),id=d.getEdges()[0].id;
  await t.open(d.setRoute(id,draw(d).routes[0].cells).updateBlock('n2',{layout:{x:450,y:50}}));
  assert(panel.querySelector('[data-routing-error]'));menu('Automatic route');assert(!panel.querySelector('[data-routing-error]'));
 }finally{t.close();}
});
test('a global retry can release an occupied bend but must respect an impossible waypoint',()=>{
 const blocks=[[0,0],[650,0],[0,300],[400,300],[270,0]].map(([x,y],id)=>({id:String(id),layout:{x,y},type:407}));
 const a={controllerId:'0',targetId:'1',id:'a'},b={controllerId:'2',targetId:'3',id:'b'};
 const s={},render=link=>routeSchematicWires(blocks,[a,link],120,72,s);
 const original=render(b).routes.find(r=>r.edgeId==='a');
 const retry=render({...b,waypoints:[original.cells[1]]});
 assert.deepEqual(s.reused,[]);assert(retry.routes.every(r=>!r.unrouted));
 assert.notDeepEqual(retry.routes.find(r=>r.edgeId==='a').cells,original.cells);
 const impossible=render({...b,waypoints:[{x:310,y:40}]});
 assert.deepEqual(s.reused,['a']);assert(impossible.routes.find(r=>r.edgeId==='b').unrouted);
});
test('bends at crossings, overlapping strokes and self-intersections cannot become fixed connections',()=>{
 const d=pairs(),[a,b]=d.getEdges();
 const locked=d.setRoute(a.id,draw(d).routes[0].cells);
 for(const points of [
  [[116,341],[230,341],[230,45],[310,45],[310,341],[520,341]],
  [[116,341],[260,341],[260,125],[205,125],[205,420],[520,420],[520,341]],
  [[116,341],[300,341],[200,341],[520,341]]
 ]){
  const edited=locked.setRoute(b.id,points.map(([x,y])=>({x,y})));
  assert(draw(edited).routes.find(r=>r.edgeId===b.id).unrouted);
 }
});
test('moving an obstacle away frees a direct path while the other lane stays still',()=>{
 const s={},blocked=pairs().addBlock({x:4,y:0,z:0},407).updateBlock('n9',{layout:{x:240,y:0}});
 const [one,two]=blocked.getEdges();
 const old=draw(blocked,s);
 assert(old.routes.find(r=>r.edgeId===one.id).cells.length>2);
 const clear=draw(blocked.updateBlock('n9',{layout:{x:240,y:-220}}),s);
 assert.deepEqual(s.reused,[two.id]);
 assert.equal(clear.routes.find(r=>r.edgeId===one.id).cells.length,2);
});
test('moving an isolated symbol through empty space within a diagonal span does not evict the entire box',()=>{
 const s={},d=pairs().updateBlock('n2',{layout:{x:500,y:180}})
  .addBlock({x:4,y:0,z:0},407).updateBlock('n9',{layout:{x:260,y:75}});
 const first=draw(d,s);
 const second=draw(d.updateBlock('n9',{layout:{x:260,y:85}}),s);
 assert.equal(s.reused.length,2);
 assert.deepEqual(first.routes,second.routes);
});
test('a fixed segment cannot occupy a parallel channel just inside the clearance band',()=>{
 const d=pairs(),[a,b]=d.getEdges();
 const locked=d.setRoute(a.id,draw(d).routes[0].cells);
 const shift=y=>locked.setRoute(b.id,[[116,341],[230,341],[230,y],[310,y],[310,341],[520,341]].map(([x,y])=>({x,y})));
 const bad=draw(shift(53));
 assert(bad.routes.find(r=>r.edgeId===b.id).unrouted);
 assert(!bad.routes.find(r=>r.edgeId===a.id).unrouted);
 assert(draw(shift(57)).routes.every(r=>!r.unrouted));
});

test('keyboard route editing cycles cables, previews segments, cancels and saves with undo',async()=>{
 const t=await appFixture(),{$,key,click,event}=t;
 try{
  const doc=pairs(),panel=$('diagram'),press=(k,o={})=>key(k,o,panel);
  const preview=()=>panel.querySelector('[data-segment-preview]');
  await t.open(doc);panel.focus();assert(press('F4').defaultPrevented);assert(preview());
  const first=preview().getAttribute('points');
  press('Escape');
  const source=panel.querySelector('[data-block-id=n3]');source.focus();key('F4',{},source);
  assert.match($('message').textContent,/CLK3 → CLK4/);press('Escape');press('F4');
  press('ArrowUp');assert.notEqual(preview().getAttribute('points'),first);
  press('ArrowDown');assert.equal(preview().getAttribute('points'),first);
  press('ArrowRight');press('ArrowLeft');$('snap-step').value='0';
  press('ArrowUp',{shiftKey:true});assert.notEqual(preview().getAttribute('points'),first);
  assert.equal(panel.querySelector('[data-segment-current]').getAttribute('y1'),'31');
  press('Escape');assert(!preview());assert.deepEqual(await t.project(),doc.snapshot());
  press('F4');press('Enter');assert(!preview());assert.deepEqual(await t.project(),doc.snapshot());
  $('snap-step').value='10';press('F4');press('ArrowDown',{shiftKey:true});press('Enter');
  assert(panel.querySelector('[data-routing-error]'));
  assert.equal((await t.project()).connections[0].controllers[0].route[1].y,51);
  click('undo');press('F4');
  for(let n=0;n<5;n++)press('ArrowDown',{shiftKey:true});
  press('Enter');assert(panel.querySelector('[data-route-locked]'));
  assert.equal((await t.project()).connections[0].controllers[0].route[1].y,91);
  press('F4');press('ArrowLeft');press('ArrowRight');press('ArrowRight',{shiftKey:true});press('ArrowLeft',{shiftKey:true});
  press('F4');assert.match($('message').textContent,/CLK3 → CLK4/);press('Escape');assert(!preview());click('undo');assert.deepEqual(await t.project(),doc.snapshot());
  press('F4');assert(!press('x').defaultPrevented);$('search').focus();assert(!preview());
  panel.focus();press('F4');event(panel,'pointermove',{clientX:240,clientY:120});
  event(panel,'pointerdown',{button:0});assert(!preview());
  assert(!press('F4',{ctrlKey:true}).defaultPrevented);
  assert(!press('F4',{metaKey:true}).defaultPrevented);
  assert(!press('F4',{altKey:true}).defaultPrevented);
  const external=doc.snapshot();external.connections[0].target={x:22,y:0,z:0};
  await t.open(new LogicDocument(external));panel.focus();press('F4');assert.match($('message').textContent,/EXT/);press('F4');press('Escape');
  await t.open(LogicDocument.create());press('F4');assert(!preview());
  await t.view('layer');assert(!press('F4').defaultPrevented);
 }finally{t.close();}
});

test('keyboard cable menu acts on the exact F4 link and edits a waypoint without a pointer',async()=>{
 const t=await appFixture(),{$,key,click}=t;
 try{
  const doc=pairs(),panel=$('diagram'),press=(k,o={})=>key(k,o,panel);
  const menu=$('native-context-menu');
  const choose=label=>{const item=[...menu.children].find(n=>n.textContent===label);assert(item,label);item.click();};
  await t.open(doc);panel.focus();press('F4');press('F4');
  assert.match($('message').textContent,/CLK3 → CLK4/);
  press('F10',{shiftKey:true});choose('Cable colour…');
  assert.equal($('wire-pair').textContent,'CLK3 → CLK4');click('wire-colour-cancel');
  panel.focus();press('F4');press('ArrowDown');press('ContextMenu');
  key('Escape',{},document.activeElement);assert.equal(document.activeElement,panel);
  assert(panel.querySelector('[data-segment-current]'));
  press('ContextMenu');choose('Move segment');press('ArrowUp');press('Enter');
  assert.deepEqual(await t.project(),doc.snapshot());
  panel.focus();press('F4');press('F4');press('ContextMenu');choose('Add waypoint');
  const point=()=>panel.querySelector('[data-keyboard-pin]');
  const x=Number(point().getAttribute('cx')),y=Number(point().getAttribute('cy'));
  press('ArrowLeft');press('ArrowRight');press('ArrowUp');press('ArrowDown');
  $('snap-step').value='5';press('ArrowDown',{shiftKey:true});
  assert.equal(+point().getAttribute('cy'),y+5);press('Enter');assert(!point());
  const links=new LogicDocument(await t.project()).getEdges();
  assert(!links[0].waypoints);assert.deepEqual(links[1].waypoints,[{x,y:y+5}]);
  click('undo');panel.focus();press('F4');press('ContextMenu');choose('Add waypoint');press('Escape');
  assert(!point());assert.deepEqual(await t.project(),doc.snapshot());
  panel.focus();press('F4');press('ContextMenu');choose('Insert component…');
  assert.equal($('splice-before').textContent,'CLK1 → CLK2');click('splice-cancel');
  panel.focus();press('F4');press('ContextMenu');choose('Disconnect link');
  assert.deepEqual(new LogicDocument(await t.project()).getEdges(),doc.getEdges().slice(1));
 }finally{t.close();}
});

test('keyboard cable menu can resume a draft point or switch back to the original segment in French',async()=>{
 const t=await appFixture(),{$,event,key}=t;
 try{
  await t.open(pairs());$('ui-language').value='fr';event('ui-language','change');
  const panel=$('diagram'),press=k=>key(k,{},panel);
  const choose=label=>[...$('native-context-menu').children].find(n=>n.textContent===label).click();
  panel.focus();press('F4');assert.match($('message').textContent,/Maj\+F10/);
  press('ContextMenu');choose('Ajouter un point de passage');press('ArrowDown');
  const point=()=>panel.querySelector('[data-keyboard-pin]');
  const y=point().getAttribute('cy');press('ContextMenu');key('Escape',{},document.activeElement);
  assert.equal(point().getAttribute('cy'),y);press('ContextMenu');choose('Déplacer le tronçon');
  assert(!point());assert(panel.querySelector('[data-segment-current]'));press('Escape');
  press('F4');press('ContextMenu');choose('Insérer un composant…');
  assert.match($('splice-note').textContent,/deux liaisons/);$('splice-cancel').click();
  assert.deepEqual(await t.project(),pairs().snapshot());
 }finally{t.close();}
});
