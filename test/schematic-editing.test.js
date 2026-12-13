/** @fileoverview Schematic-only editing must preserve native and simulation data. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,writeProject,readProject,exportSchematicSvg,simulationFingerprint,moveSymbols,defaultRailClock} from '../src/index.js';
import {arrangeSymbols} from '../src/commands/DiagramLayout.js';
import {appFixture} from './support/app-fixture.mjs';
function fixture(){
 let d=LogicDocument.create();
 for(let x=0;x<5;x++)d=d.addBlock({x,y:0,z:0},405).updateBlock('n'+(x+1),{layout:{x:0,y:0}});
 return d.connect('n1','n2').connect('n1','n3').connect('n3','n4').connect('n2','n4');
}
test('automatic layout respects fixed symbols and arranges acyclic sources before targets',async()=>{
 const d=fixture().updateBlock('n5',{locked:true}),out=arrangeSymbols(d);
 assert.deepEqual(out.block('n5').layout,{x:0,y:0});
 for(const e of out.getEdges())assert(out.block(e.controllerId).layout.x<out.block(e.targetId).layout.x);
 assert.equal(new Set(out.readOnly().blocks.map(b=>JSON.stringify(b.layout))).size,5);
 assert.equal(simulationFingerprint(out),simulationFingerprint(d));
 assert.deepEqual(arrangeSymbols(out).snapshot(),out.snapshot());
 assert.throws(()=>moveSymbols(out,['n1','n5'],{x:10,y:15}),/locked/i);
 const sub=arrangeSymbols(d,['n1','n2']);assert.deepEqual(sub.block('n3').layout,d.block('n3').layout);
 assert.deepEqual(arrangeSymbols(LogicDocument.create()).snapshot(),LogicDocument.create().snapshot());
 const clock=defaultRailClock(),sorted=arrangeSymbols(clock);
 assert.deepEqual(sorted.getEdges(),clock.getEdges());
 assert.equal(new Set(sorted.readOnly().blocks.map(b=>b.layout.x)).size,5);
 const cyclic=arrangeSymbols(fixture().connect('n4','n2'));
 assert(cyclic.block('n2').layout.x>cyclic.block('n1').layout.x);
 assert.equal(exportSchematicSvg(sorted).match(/data-wire="true"/g).length,25);
 const extra=d.snapshot();extra.connections[0].controllers.push({id:'outside',position:{x:-7,y:-7,z:-7}});
 assert.equal(arrangeSymbols(new LogicDocument(extra)).getEdges().length,5);
});
test('a wire colour belongs to one directed connection, persists and cannot inject SVG',()=>{
 const d=arrangeSymbols(fixture()),id=d.getEdges()[0].id;
 const changed=d.setWireColour(id,'#ab12cd').updateBlock('n1',{locked:true});
 assert.equal(simulationFingerprint(changed),simulationFingerprint(d));
 const restored=readProject(writeProject(changed));assert(restored.block('n1').locked);
 assert.equal(restored.getEdges()[0].colour,'#ab12cd');
 const svg=exportSchematicSvg(restored);
 assert.equal((svg.match(/stroke="#ab12cd"/g)||[]).length,2);
 assert.match(svg,/data-locked/);
 assert.deepEqual(restored.setWireColour(id,null).getEdges(),d.getEdges());
 assert.throws(()=>d.setWireColour('unknown','#112233'),/Unknown/);
 assert.throws(()=>d.setWireColour(id,'url(external)'),/colour/);
 assert.throws(()=>d.updateBlock('n1',{locked:'no'}),/locked/);
});
test('schematic context commands, drag guides and undo operate on the active selection',async()=>{
 const t=await appFixture();try{
  const {click,event,$}=t;
  await t.open(fixture());click('auto-layout');await t.flush();
  const panel=$('diagram'),node=id=>panel.querySelector('[data-block-id='+id+']');
  const menu=(element,text)=>{event(element,'contextmenu',{});const item=[...$('native-context-menu').children].find(b=>b.textContent===text);assert(item,text);item.click();};
  menu(node('n1'),'Lock position');assert(node('n1').hasAttribute('data-locked'));
  const start=()=>event(node('n1'),'pointerdown',{button:0,pointerId:3,clientX:0,clientY:0});
  start();assert.match($('message').textContent,/locked/);menu(node('n1'),'Unlock position');
  const drag=(x,y,altKey=false)=>event(panel,'pointermove',{pointerId:3,clientX:x,clientY:y,altKey});
  start();drag(0,20);assert(panel.querySelector('[data-snap-guide=x]'));drag(20,0);assert(panel.querySelector('[data-snap-guide]'));
  drag(31,11,true);assert(!panel.querySelector('[data-snap-guide]'));event(panel,'pointerup',{pointerId:3});await t.flush();
  assert.deepEqual((await t.project()).blocks[0].layout,{x:31,y:11});click('undo');
  start();drag(0,20);event(panel,'pointerup',{pointerId:3});await t.flush();
  assert(!panel.querySelector('[data-snap-guide]'));click('undo');
  const wire=()=>panel.querySelector('[data-wire]');
  menu(wire(),'Cable colour…');click('wire-colour-cancel');
  menu(wire(),'Cable colour…');$('wire-colour').value='#ac3478';click('wire-colour-apply');
  assert.equal(wire().getAttribute('stroke'),'#ac3478');
  menu(wire(),'Cable colour…');click('wire-colour-reset');assert.notEqual(wire().getAttribute('stroke'),'#ac3478');
  menu(wire(),'Select endpoints');assert.equal($('selection-count').textContent,'2 selected');
  click('arrange-selection');click('lock-symbols');assert($('align-row').disabled);
  click('lock-symbols');assert(!$('align-row').disabled);
  menu(panel,'Auto layout');
  await t.view('layer');assert($('auto-layout').disabled);
 }finally{t.close();}
});
test('ordered waypoints are part of the routing key, not native data, and blocked paths remain explicit',async()=>{
 const {routeSchematicWires}=await import('../src/visual/SchematicRouting.js');
 const d=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:2,y:0,z:0},410).connect('n1','n2');
 const id=d.getEdges()[0].id,points=[{x:140,y:-90},{x:185,y:-90}];
 const route=doc=>routeSchematicWires(doc.readOnly().blocks,doc.getEdges(),120,72).routes[0];
 const initial=route(d),manual=d.setWaypoints(id,points),via=route(manual);
 assert(!via.unrouted);assert.notEqual(initial.path,via.path);
 assert(via.cells.some(p=>p.y===-90));
 assert.equal(simulationFingerprint(manual),simulationFingerprint(d));
 assert.deepEqual(readProject(writeProject(manual)).getEdges()[0].waypoints,points);
 assert.deepEqual(route(manual.setWaypoints(id,[])),initial);
 const invalid=d.setWaypoints(id,[{x:50,y:41}]);assert(route(invalid).unrouted);
 assert.match(exportSchematicSvg(invalid),/data-routing-error/);
 assert.throws(()=>d.setWaypoints(id,[{x:Infinity,y:0}]),/coordinates/);
 assert.throws(()=>d.setWaypoints('unknown',[]),/Unknown/);
 assert.throws(()=>d.setWaypoints(id,Array(33).fill(points[0])),/waypoints/);
});
test('place, cancel and remove manual waypoints without creating or removing a link',async()=>{
 const t=await appFixture();try{
  const {click,event,$}=t;
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:2,y:0,z:0},410).connect('n1','n2'));
  const panel=$('diagram');
  const menu=label=>{event(panel.querySelector('[data-wire],[data-routing-error]'),'contextmenu',{});const b=[...$('native-context-menu').children].find(b=>b.textContent===label);assert(b,label);b.click();};
  const place=(x,y)=>event(panel,'pointerdown',{button:0,clientX:x,clientY:y,pointerId:6});
  menu('Add waypoint');t.key('Escape');place(132,12);assert(!panel.querySelector('[data-waypoint]'));
  menu('Add waypoint');place(155,-85);assert(panel.querySelector('[data-waypoint]'));
  menu('Remove last waypoint');assert(!panel.querySelector('[data-waypoint]'));
  click('undo');menu('Automatic route');assert(!panel.querySelector('[data-waypoint]'));
  menu('Add waypoint');place(40,40);assert(panel.querySelector('[data-routing-error]'));
  menu('Automatic route');assert.equal(panel.querySelectorAll('[data-wire]').length,1);
 }finally{t.close();}
});
test('external cable labels and feedback layout retain isolated and self-connected endpoints',async()=>{
 const t=await appFixture();try{
  const d=fixture().connect('n1','n1').connect('n4','n1').snapshot();
  d.connections.push({id:'outside',target:{x:0,y:0,z:0},controllers:[{id:'ext',position:{x:-7,y:-7,z:-7}}]});
  const sorted=arrangeSymbols(new LogicDocument(d));assert.equal(sorted.getEdges().length,7);
  await t.open(sorted);
  const external=t.$('diagram').querySelector('[data-wire][data-edge-id=ext]');
  t.event(external,'contextmenu',{});[...t.$('native-context-menu').children].find(b=>b.textContent==='Cable colour…').click();
  assert.match(t.$('wire-pair').textContent,/External/);t.click('wire-colour-cancel');
 }finally{t.close();}
});
test('copy and insertion shift manual stops with their symbols',async()=>{
 const {duplicateBlocks,insertTemplate}=await import('../src/index.js');
 const base=fixture(),id=base.getEdges()[0].id;
 const doc=base.setWaypoints(id,[{x:70,y:-50}]).setWireColour(id,'#b82244');
 const copy=duplicateBlocks(doc,['n1','n2'],{x:0,y:0,z:2});
 assert.deepEqual(copy.document.getEdges().at(-1).waypoints,[{x:130,y:30}]);
 assert.equal(copy.document.getEdges().at(-1).colour,'#b82244');
 const inserted=insertTemplate(base,doc,{x:0,y:10,z:0});
 assert.deepEqual(inserted.document.getEdges().find(e=>e.colour).waypoints,[{x:290,y:-50}]);
 assert.deepEqual(doc.getEdges()[0].waypoints,[{x:70,y:-50}]);
});

test('schematic grid step is persistent, bypassable and independent of alignment guides',async()=>{
 const t=await appFixture(),{$,event}=t;
 try{
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},405));
  const grid=$('snap-step');
  assert.equal(grid.value,'10');
  const move=async(step,x,y,altKey=false)=>{
   grid.value=step;event(grid,'change');
   const node=$('diagram').querySelector('[data-block-id=n1]');
   event(node,'pointerdown',{pointerId:6,button:0,clientX:0,clientY:0});
   event('diagram','pointermove',{pointerId:6,clientX:x,clientY:y,altKey});
   event('diagram','pointerup',{pointerId:6});await t.flush();
   return (await t.project()).blocks[0].layout;
  };
  assert.deepEqual(await move('20',33,-23),{x:40,y:-20});
  assert.equal(JSON.parse(window.localStorage.getItem('sml.appearance.v1')).grid,20);
  assert.deepEqual(await move('5',13,-12),{x:55,y:-30});
  assert.deepEqual(await move('0',12,13),{x:67,y:-17});
  assert.deepEqual(await move('20',13,17,true),{x:80,y:0});
 }finally{t.close();}
});
