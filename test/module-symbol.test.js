/** @fileoverview Folding changes presentation only. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock,exportSchematicSvg,LogicDocument} from '../src/index.js';
import {defineGroup} from '../src/commands/CircuitEdits.js';
import {appFixture} from './support/app-fixture.mjs';

const settings={name:'Clock & <stage>',colour:'#abcdef',note:'Feedback',collapsed:true};
const clock=()=>defineGroup(defaultRailClock(),['n18','n10','n2'],settings);
test('clock module exposes only crossing directions with editable, real block identities',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const doc=clock(),panel=$('diagram');
  await t.open(doc);
  const outlet=()=>panel.querySelector('[data-interface=n18]');
  assert(panel.querySelector('[data-module="0"]'));
  assert.equal(panel.querySelectorAll('[data-interface]').length,1);
  assert.equal(outlet().querySelectorAll('[data-port]').length,2);
  assert.equal(panel.querySelectorAll('[data-wire]').length,23);
  assert(!panel.querySelector('[data-routing-error]'));
  assert.match(outlet().textContent,/OR18/);
  assert(!outlet().querySelector('[data-symbol-kind]'));
  event(outlet(),'pointerdown',{button:0,pointerId:1});
  assert.equal($('inspector-reference').value,'OR18');
  assert(!panel.hasPointerCapture(1));
  assert.equal(panel.querySelectorAll('[data-frame-grip]').length,1);
  event(outlet().querySelector('[data-port=output]'),'pointerdown',{button:0});
  event(panel.querySelector('[data-block-id=n5] [data-port=input]'),'pointerdown',{button:0});
  await t.flush();
  assert(panel.querySelector('[data-controller-id=n18][data-target-id=n5]'));
  click('undo');await t.flush();
  assert.deepEqual((await t.project()).connections,doc.snapshot().connections);
  event(panel.querySelector('[data-group-title]'),'click');await t.flush();
  assert(!panel.querySelector('[data-interface]'));
  assert.equal(panel.querySelectorAll('[data-wire]').length,25);
  assert.deepEqual((await t.project()).blocks,doc.snapshot().blocks);
 }finally{t.close();}
});

test('folded internal chains use distinct single-sided pins, compact across overlap and keep paired references',()=>{
 let doc=LogicDocument.create();
 for(let x=0;x<5;x++)doc=doc.addBlock({x,y:0,z:0},410);
 doc=doc.connect('n1','n2').connect('n2','n3').connect('n3','n4').connect('n4','n5');
 const raw=doc.snapshot();
 for(const b of raw.blocks)b.layout={x:0,y:0};
 const folded=defineGroup(new LogicDocument(raw),['n2','n3','n4'],settings);
 const edge=folded.getEdges()[0].id;
 const svg=exportSchematicSvg(folded.setCrossReference(edge,true));
 assert.equal((svg.match(/data-interface=/g)??[]).length,2);
 assert.equal((svg.match(/data-cross-reference=/g)??[]).length,2);
 assert.match(svg,/Clock &amp; &lt;stage&gt;/);
 assert.equal((svg.match(/data-port="/g)??[]).length,6);
 assert(!svg.includes('data-block-id="n3"'));
 const all=defineGroup(doc,doc.readOnly().blocks.map(b=>b.id),settings);
 const empty=exportSchematicSvg(all);
 assert.match(empty,/data-module="0"/);
 assert(!empty.includes('data-port='));
});

test('active pins escape custom labels, preserve full names and expose the expanded note',()=>{
 const raw=clock().snapshot();
 const gate=raw.blocks.find(b=>b.id==='n18');
 gate.active=true;gate.label='A&B<feedback>';
 const svg=exportSchematicSvg(new LogicDocument(raw));
 assert.match(svg,/data-interface="n18" class="sim-on"/);
 assert.match(svg,/A&amp;B&lt;feedback&gt;/);
 assert.match(svg,/A&amp;B&lt;feed…/);
 raw.groups[0].collapsed=false;
 raw.groups[0].name='Stage '.repeat(12);
 raw.groups[0].note='Detailed note '.repeat(12);
 const expanded=exportSchematicSvg(new LogicDocument(raw));
 assert.match(expanded,/Detailed note .*…/);
 assert(!expanded.includes('data-interface='));
});
