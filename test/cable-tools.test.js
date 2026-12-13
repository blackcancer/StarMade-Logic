/** @fileoverview Paired callouts and atomic inline insertion. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument,exportSchematicSvg,writeProject,readProject,simulationFingerprint,duplicateBlocks,defaultRailClock} from '../src/index.js';
import {insertOnCable,nextFreeCell} from '../src/commands/CircuitEdits.js';
import {appFixture} from './support/app-fixture.mjs';

function circuit(){
 let d=LogicDocument.create();
 for(const [x,y] of [[0,0],[420,0],[420,200]])d=d.addBlock({x:d.blockCount,y:0,z:0},407).updateBlock('n'+(d.blockCount+1),{layout:{x,y}});
 return d.connect('n1','n2').connect('n1','n3').connect('n2','n1');
}
test('cross-references pair exact terminals, escape labels and preserve physical state, locks and copies',()=>{
 const d=circuit().updateBlock('n1',{label:'<Source>'}),[a,b,c]=d.getEdges();
 const named=d.setWireColour(a.id,'#abcdef').setWaypoints(a.id,[{x:210,y:-70}]);
 const pairs=named.setCrossReference(a.id,true).setCrossReference(b.id,true).setCrossReference(c.id,true);
 assert.equal(simulationFingerprint(pairs),simulationFingerprint(named));
 const restored=readProject(writeProject(pairs)),svg=exportSchematicSvg(restored);
 assert.equal((svg.match(/data-cross-reference=/g)??[]).length,6);
 assert(!svg.includes('data-wire="true"'));assert(!svg.includes('<Source>'));assert(svg.includes('&lt;Source&gt;'));
 assert.match(svg,/X1/);assert.match(svg,/X2/);assert.match(svg,/X3/);
 const copy=duplicateBlocks(pairs,['n1','n2'],{x:0,y:1,z:0}).document;
 assert.equal(copy.getEdges().filter(e=>e.crossReference).length,5);
 assert.equal((exportSchematicSvg(copy).match(/data-cross-reference=/g)??[]).length,10);
 assert.deepEqual(restored.setCrossReference(a.id,false).getEdges()[0],named.getEdges()[0]);
 assert.throws(()=>d.setCrossReference('unknown',true),/Unknown/);
 const raw=d.snapshot();raw.connections[0].controllers[0].crossReference='true';
 assert.throws(()=>new LogicDocument(raw),/reference/i);
 const external=d.snapshot();external.connections[0].controllers[0].position.x=10;
 assert.throws(()=>new LogicDocument(external).setCrossReference(a.id,true),/external/i);
 external.connections[0].controllers[0].crossReference=true;
 assert.match(exportSchematicSvg(new LogicDocument(external)),/data-wire=/);
});
test('insert replaces just the selected directed link, protects occupied cells and orphan metadata',()=>{
 const d=circuit(),[a,b,c]=d.getEdges(),pin={x:210,y:41};
 const before=d.setWireColour(a.id,'#aabbcc').setCrossReference(a.id,true);
 assert.deepEqual(nextFreeCell(before,0),{x:3,y:0,z:0});
 const result=insertOnCable(before,a.id,410,pin),after=result.document;
 assert.equal(after.blockCount,4);assert.equal(before.blockCount,3);
 assert.deepEqual(after.block(result.id).layout,{x:150,y:0});
 const edges=after.getEdges();assert.equal(edges.length,4);
 assert(!edges.some(e=>e.id===a.id));
 for(const original of [b,c])assert.deepEqual(edges.find(e=>e.id===original.id),original);
 assert.deepEqual(edges.filter(e=>e.colour==='#aabbcc').map(e=>[e.controllerId,e.targetId]).sort(),[['n1',result.id],[result.id,'n2']]);
 assert.notEqual(simulationFingerprint(after),simulationFingerprint(before));
 const data=d.snapshot();data.texts.push({position:{x:3,y:0,z:0},initial:'orphan'});
 data.connections[0].controllers[0].position.x=4;
 const external=new LogicDocument(data);assert.deepEqual(nextFreeCell(external,0),{x:5,y:0,z:0});
 assert.throws(()=>insertOnCable(external,a.id,410,pin),/internal/i);
 assert.throws(()=>insertOnCable(d,'unknown',410,pin),/internal/i);
 assert.throws(()=>insertOnCable(d,a.id,479,pin),/inline/i);
 const offset=insertOnCable(d,b.id,407,{x:40,y:20});
 const p=offset.document.block(offset.id).layout;
 assert(Math.abs(p.x)>=150||Math.abs(p.y)>=100);
});
test('jump between paired labels with pointer or keyboard, restore the cable and preview insertion before applying',async()=>{
 const t=await appFixture();
 try{
  const {click,event,$}=t,d=circuit(),edge=d.getEdges()[0],panel=$('diagram');
  await t.open(d);
  const menu=(node,name)=>{
   event(node,'contextmenu',{clientX:210,clientY:41});
   const item=[...$('native-context-menu').children].find(b=>b.textContent===name);
   assert(item,name);item.click();
  };
  const wire=()=>panel.querySelector('[data-wire][data-edge-id='+edge.id+']');
  menu(wire(),'Use cross-references');
  const [out,input]=panel.querySelectorAll('[data-cross-reference]');
  assert.equal(out.dataset.edgeId,input.dataset.edgeId);
  event(out,'pointerover');assert(input.classList.contains('followed-wire'));event(out,'pointerout');
  event(out,'click');assert.equal($('inspector-reference').value,'CLK2');
  t.key('Enter',{},input);assert.equal($('inspector-reference').value,'CLK1');
  t.key('ContextMenu',{},out);assert.match($('native-context-menu').textContent,/Show cable/);t.key('Escape');
  menu(input,'Show cable');assert(wire());
  menu(wire(),'Insert component…');assert($('splice-dialog').open);
  assert.match($('splice-before').textContent,/CLK1 → CLK2/);
  assert.match($('splice-after').textContent,/CLK1 → CLK\d+ → CLK2/);
  assert.equal($('block-count').textContent,'3');click('splice-cancel');assert(!($('splice-dialog').open));assert(wire());
  menu(wire(),'Insert component…');$('splice-type').value='410';event('splice-type','change');
  const runs=[...$('splice-preview').querySelectorAll('svg>g>path')].map(p=>p.getAttribute('d'));
  assert.match(runs[0],/^M84 21H144/);
  assert.match(runs[1],/^M0 21H30M86 21H144/);
  assert.equal(runs[2],'M0 21H32');
  assert.match($('splice-after').textContent,/CLK1 → NOT\d+ → CLK2/);
  click('splice-apply');await t.flush();
  assert.equal($('block-count').textContent,'4');assert.match($('inspector-reference').value,/^NOT/);
  assert(!wire());click('undo');assert(wire());assert.equal($('block-count').textContent,'3');
  menu(wire(),'Insert component…');click('redo');click('splice-apply');assert.match($('splice-note').textContent,/changed/);
  click('splice-cancel');
 }finally{t.close();}
});
test('changing one branch into a pair preserves the locked lane of its sibling',()=>{
 const d=circuit(),[a,b]=d.getEdges();
 const svg=exportSchematicSvg(d);
 const cells=JSON.parse(svg.split('data-wire="true"').find(s=>s.startsWith(' data-net="n1" data-edge-id="'+b.id+'"')).match(/data-cells="([^"]+)"/)[1].replaceAll('&quot;','"'));
 const locked=d.setRoute(b.id,cells);
 assert(!exportSchematicSvg(locked).includes('data-routing-error'));
 assert(!exportSchematicSvg(locked.setCrossReference(a.id,true)).includes('data-routing-error'));
});
test('callout preview uses the pair centre and cannot commit a failed component choice',async()=>{
 const t=await appFixture();
 try{
  const {click,event,$}=t,d=circuit();await t.open(d.setCrossReference(d.getEdges()[0].id,true));
  const tag=$('diagram').querySelector('[data-cross-reference]');
  event(tag,'contextmenu',{clientX:0,clientY:0});
  const actions=[...$('native-context-menu').children];
  assert(!actions.some(b=>b.textContent==='Lock route'));
  actions.find(b=>b.textContent==='Insert component…').click();
  assert($('splice-preview').querySelector('svg'));
  $('splice-type').value='unknown';event('splice-type','change');
  assert($('splice-apply').disabled);assert.match($('splice-note').textContent,/inline/);
  $('splice-type').value='409';event('splice-type','change');click('splice-apply');
  assert.equal($('diagram').querySelectorAll('[data-cross-reference]').length,0);
  assert.match($('inspector-reference').value,/OR/);
 }finally{t.close();}
});
