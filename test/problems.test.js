/** @fileoverview Filtering, navigation, integrity and coverage of the Problems window. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';

test('Problems filters, navigates both ways across views and exports without authoring edits',async()=>{
 const t=await appFixture(),{$,click,key,event}=t;
 try{
  key('F8',{shiftKey:true});assert.equal($('inspector-reference').value,'RL13');
  assert(key('m',{ctrlKey:true,shiftKey:true}).defaultPrevented);
  assert($('problem-dialog').open);
  assert.equal($('problem-list').children.length,5);
  assert.match($('problem-list').textContent,/SPD1/);
  const filter=(id,value)=>{$(id).value=value;event(id,'input');};
  filter('problem-query','rl12');assert.equal($('problem-list').children.length,1);
  click('problem-save');await t.flush();
  const report=JSON.parse(await t.downloads.at(-1).text());
  assert.equal(report.findings.length,1);assert.deepEqual(report.findings[0].ids,['n12']);
  filter('problem-query','');filter('problem-severity','error');assert($('problem-save').disabled);
  filter('problem-severity','warning');filter('problem-source','Structure');assert.equal($('problem-list').children.length,0);
  filter('problem-source','Simulation');assert.equal($('problem-list').children.length,5);
  $('problem-list').querySelector('button').click();assert(!$('problem-dialog').open);
  assert.equal($('inspector-reference').value,'SPD1');
  key('F8');assert.equal($('inspector-reference').value,'RL6');
  key('F8',{shiftKey:true});assert.equal($('inspector-reference').value,'SPD1');
  await t.view('layer');key('F8',{shiftKey:true});assert.equal($('inspector-reference').value,'RL13');
  assert($('undo').disabled);
  click('problems');click('problem-close');assert(!$('problem-dialog').open);
 }finally{t.close();}
});

test('Problems resolves native endpoints, reports orphan records, syntax and blocked drawing routes',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  const d=LogicDocument.create().addBlock({x:0,y:0,z:0},479).addBlock({x:1,y:0,z:0},405)
    .setInitialText('n1','[DEL]bad').connect('n1','n2');
  const data=d.snapshot();
  data.texts.push({position:{x:12,y:0,z:0},initial:'untouched'});
  data.connections.push({id:'outside',target:{x:-3,y:0,z:0},controllers:[{id:'external',position:{x:1,y:0,z:0}}]});
  await t.open(new LogicDocument(data));
  const tag=document.createElement('span');tag.dataset.routingError=d.getEdges()[0].id;$('diagram').querySelector('svg').append(tag);
  click('problems');
  const list=$('problem-list');
  for(const code of ['W_ORPHAN_METADATA','E_EXTERNAL_SIGNAL','W_EXTERNAL_LINK','E_DISPLAY_CONTROLLER','E_DEL','W_UNROUTED'])assert(list.textContent.includes(code),code);
  assert.equal(list.querySelector('[data-code=W_ORPHAN_METADATA] button'),null);
  list.querySelector('[data-code=E_DISPLAY_CONTROLLER] button').click();
  assert.equal($('selection-count').textContent,'2 selected');
  await t.view('layer');click('problems');list.querySelector('[data-code=E_DEL] button').click();
  assert.equal($('inspector-reference').value,'DISP1');
  assert($('terminal-tab').classList.contains('selected'));
 }finally{t.close();}
});

test('Problems pages every preserved record and skips records without a local endpoint',async()=>{
 const t=await appFixture(),{$,click,key}=t;
 try{
  const data=LogicDocument.create().snapshot();
  for(let i=0;i<61;i++)data.texts.push({position:{x:i,y:0,z:0},initial:'keep'});
  await t.open(new LogicDocument(data));key('F8');assert($('problem-dialog').open);
  assert.equal($('problem-list').children.length,50);click('problem-next');assert.equal($('problem-list').children.length,11);
  click('problem-prev');assert($('problem-prev').disabled);click('problem-close');
  await t.open(LogicDocument.create());click('problems');assert.match($('problem-count').textContent,/No findings/);
 }finally{t.close();}
});

test('Problem navigation falls back to the physical layer on summary drawings',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  const data=LogicDocument.create().addBlock({x:0,y:8,z:0},405).addBlock({x:1,y:8,z:0},410).connect('n1','n2').snapshot();
  for(let i=0;i<300;i++)data.connections[0].controllers.push({id:'extra'+i,position:{x:0,y:8,z:0}});
  await t.open(new LogicDocument(data));click('problems');
  assert.match($('problem-scope').textContent,/open the detailed schematic/);
  $('problem-list').querySelector('button').click();
  assert.equal($('layer-select').value,'8');assert(!$('layer-control').classList.contains('hidden'));
  assert.equal($('selection-count').textContent,'2 selected');
 }finally{t.close();}
});

test('Moving a locked cable endpoint produces a navigable routing warning that clears on automatic routing',async()=>{
 const {routeSchematicWires}=await import('../src/visual/SchematicRouting.js');
 const t=await appFixture(),{$,click}=t;
 try{
  const d=LogicDocument.create().addBlock({x:0,y:0,z:0},407).addBlock({x:1,y:0,z:0},407)
    .updateBlock('n1',{layout:{x:0,y:0}}).updateBlock('n2',{layout:{x:500,y:0}}).connect('n1','n2');
  const [edge]=d.getEdges(),cells=routeSchematicWires(d.readOnly().blocks,[edge],120,72).routes[0].cells;
  const moved=d.setRoute(edge.id,cells).updateBlock('n2',{layout:{x:480,y:30}});
  await t.open(moved);click('problems');
  const target=$('problem-list').querySelector('[data-code=W_UNROUTED] button');
  assert.match(target.textContent,/CLK1 → CLK2/);target.click();
  assert.equal($('selection-count').textContent,'2 selected');
  await t.open(moved.setRoute(edge.id,null));click('problems');
  assert.equal($('problem-list').children.length,0);
 }finally{t.close();}
});

test('status bar surfaces design, simulation, export and rejected cell conflicts without mutating the circuit',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const d=LogicDocument.create().addBlock({x:0,y:0,z:0},410).addBlock({x:1,y:0,z:0},405)
    .addBlock({x:3,y:0,z:0},3000).updateBlock('n2',{label:'NOT1',orientation:25});
  await t.open(d);click('problem-status');
  const list=$('problem-list');
  for(const [code,severity] of Object.entries({W_DUPLICATE_REFERENCE:'warning',I_ISOLATED:'info',W_MISSING_INPUT:'warning',E_ORIENTATION:'error',I_UNSIMULATED:'info',E_DATA_LOSS:'error'})){
   assert.equal(list.querySelector('[data-code='+code+']')?.dataset.severity,severity,code);
  }
  $('problem-severity').value='info';event('problem-severity','input');
  assert.equal(list.children.length,4);
  $('problem-severity').value='';event('problem-severity','input');
  list.querySelector('[data-code=W_DUPLICATE_REFERENCE] button').click();
  assert.equal($('selection-count').textContent,'2 selected');
  await t.view('layer');$('block-list').children[0].click();
  $('properties').elements.namedItem('x').value='1';event('properties','submit');
  click('problem-status');assert.match(list.querySelector('[data-code=E_COLLISION]').textContent,/Rejected/);
  list.querySelector('[data-code=E_COLLISION] button').click();
  assert.equal($('inspector-reference').value,'NOT1');assert.equal($('properties').elements.namedItem('x').value,'1');
  assert.deepEqual(await t.project(),d.snapshot());
  $('inspector-reference').value='SW';event('inspector-reference','change');click('problem-status');
  assert(!list.querySelector('[data-code=E_COLLISION]'));
  assert(!list.querySelector('[data-code=W_DUPLICATE_REFERENCE]'));
 }finally{t.close();}
});

test('export checks match each native version, contacts, display adjacency and cycle evidence',async()=>{
 const {collectProblems}=await import('../web/problems.js');
 const {simulationDemo}=await import('../src/index.js');
 const demo=simulationDemo();
 const find=(doc,code,cycle)=>collectProblems(doc,[],{cycle}).filter(r=>r.code===code);
 assert.deepEqual(find(demo,'I_ISOLATED'),[]);
 const d=demo.snapshot();d.templateVersion=1;
 assert(find(new LogicDocument(d),'E_DATA_LOSS').length);
 d.templateVersion=2;d.blocks[2].orientation=16;
 assert(find(new LogicDocument(d),'E_DATA_LOSS').some(r=>r.ids.includes('n3')));
 d.templateVersion=6;assert.equal(find(new LogicDocument(d),'E_UNSUPPORTED').length,1);
 assert.equal(find(demo.setInitialText('n2','é'.repeat(33000)),'E_DATA_LOSS').length,1);
 assert.equal(find(demo,'I_CYCLE_UNPROVEN',{status:'limit',reason:'Budget reached'})[0].message,'Budget reached');
 assert.deepEqual(find(demo,'I_CYCLE_UNPROVEN',{status:'stable'}),[]);
 const other=demo.addBlock({x:55,y:0,z:0},411).connect('n1','n24');
 assert.equal(find(other,'I_UNSIMULATED').length,1);
 assert.equal(find(other,'E_UNSUPPORTED_BLOCK').length,1);
 assert.equal(find(demo,'E_DATA_LOSS').length,0);
});

test('F8 rescans a refused move and locates its occupant even without a document revision',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  const d=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},410).connect('n1','n2');
  await t.open(d);await t.view('layer');click('problem-status');click('problem-close');
  $('properties').elements.namedItem('x').value='1';event('properties','submit');
  key('F8');assert.equal($('inspector-reference').value,'NOT2');
  assert.match($('message').textContent,/E_COLLISION/);
  assert.deepEqual(await t.project(),d.snapshot());
 }finally{t.close();}
});

test('native placement distinguishes reserved metadata from an occupied cell',async()=>{
 const t=await appFixture({offline:false});
 try{
  const data=LogicDocument.create().addBlock({x:0,y:0,z:0},405).snapshot();
  data.texts.push({position:{x:1,y:0,z:0},initial:'reserved'});
  await t.open(new LogicDocument(data));await t.view('native');
  document.querySelector('[data-category="logic"]').click();document.querySelector('[data-component-type="405"]').click();
  for(const x of [1,0]){
   t.native.onAction({mode:'place',type:405,orientation:0,position:{x,y:0,z:0}});await t.flush();
   t.click('problem-status');assert.equal(!!t.$('problem-list').querySelector('[data-code=E_COLLISION]'),x===0);
   t.click('problem-close');
  }
  assert.deepEqual(await t.project(),data);
 }finally{t.close();}
});

test('completion of a background cycle proof keeps the F8 cursor in the current diagnostic list',async()=>{
 const {installProblems}=await import('../web/problems.js');
 const {defaultRailClock}=await import('../src/index.js');
 const t=await appFixture();
 try{
  const project=defaultRailClock(),visited=[],cycle={status:'running'};
  const next=installProblems({document:()=>project,context:()=>({cycle}),routes:()=>null,status(){},locate:r=>visited.push(r.reference)});
  next(false);cycle.status='cycle';next(false);
  assert.deepEqual(visited,['SPD1','RL6']);
  cycle.status='limit';cycle.reason='No repeat yet';next(false);
  assert.match(t.$('problem-list').textContent,/I_CYCLE_UNPROVEN/);
 }finally{t.close();}
});

test('localized diagnostics support translated search, stable codes, F8 and original export data',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  const locale=lang=>{$('ui-language').value=lang;event('ui-language','change');};
  locale('fr');click('problems');
  assert.match($('problem-list').textContent,/Avertissement/);
  assert.match($('problem-count').textContent,/1–5 sur 5/);
  $('problem-query').value='vitesse';event('problem-query','input');assert.equal($('problem-list').children.length,5);
  assert.match($('problem-list').querySelector('button').title,/Localiser SPD1/);
  click('problem-save');await t.flush();
  const report=JSON.parse(await t.downloads.at(-1).text());
  assert.equal(report.findings[0].code,'W_RAIL_PREVIEW');assert.match(report.findings[0].message,/rail-contact/);
  click('problem-close');locale('de');key('F8');assert.match($('message').textContent,/Geschwindigkeit/);
  click('problems');$('problem-query').value='W_RAIL_PREVIEW';event('problem-query','input');
  assert.equal($('problem-list').children.length,5);click('problem-close');
  locale('fr');await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},410).updateBlock('n1',{label:'Save project'}));
  click('problems');$('problem-query').value='';event('problem-query','input');
  assert.match($('problem-list').textContent,/Aucune entrée/);assert.match($('problem-list').textContent,/Save project/);
 }finally{t.close();}
});
