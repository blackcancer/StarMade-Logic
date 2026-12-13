/** @fileoverview Printable, dimensioned physical placement and native rail direction. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';
import {drawingSheets} from '../web/drawing.js';

test('default print includes the actual four-rail loop and every clock position',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  click('drawing');
  assert($('drawing-layers').checked);
  assert.equal($('drawing-info').textContent,'1 / 3');
  click('drawing-next');
  const sheet=$('drawing-preview');
  assert.equal(sheet.querySelectorAll('[data-physical]').length,22);
  assert.deepEqual([...sheet.querySelectorAll('[data-rail-direction]')].map(n=>n.dataset.railDirection),['+X','+Z','-Z','-X']);
  assert.equal(sheet.querySelector('[data-physical=n6]').getAttribute('transform'),'translate(0 120)');
  assert.equal(sheet.querySelector('[data-physical=n7]').getAttribute('transform'),'translate(120 120)');
  assert.equal(sheet.querySelector('[data-physical=n12]').getAttribute('transform'),'translate(0 240)');
  assert.equal(sheet.querySelector('[data-physical=n13]').getAttribute('transform'),'translate(120 240)');
  assert(sheet.querySelector('[data-layer-grid]'));
  assert.match(sheet.textContent,/Layer Y = 0/);
  assert.match(sheet.textContent,/1 cell = 1 block/);
  click('drawing-next');assert.match(sheet.textContent,/Bill of materials/);
  $('drawing-layers').click();click('drawing-defaults');click('drawing-close');click('drawing');
  assert(!$('drawing-layers').checked);assert.equal($('drawing-info').textContent,'1 / 2');
 }finally{t.close();}
});

test('sparse planes tile without blank pages, reference the right sheet and flag unknown orientations',async()=>{
 const t=await appFixture();
 try{
  let d=LogicDocument.create();
  for(const [x,y,z,orientation] of [[-8,-2,0,2],[800,-2,0,0],[800,-2,800,31],[0,2,0,13]])d=d.addBlock({x,y,z},662).updateBlock('n'+(1+d.blockCount),{orientation});
  d=d.connect('n1','n2').connect('n3','n4');
  const pages=drawingSheets(d,{paper:'A4',orientation:'landscape',layers:true,links:true,title:'Test',date:'',number:'',revision:'',author:''});
  assert.equal(pages.length,6);
  assert.deepEqual(pages.slice(1,5).map(p=>p.querySelector('[data-rail-direction]').dataset.railDirection),['+Y','-Y','?','+X']);
  assert.match(pages[1].textContent,/Layer Y = -2/);assert.match(pages[4].textContent,/Layer Y = 2/);
  assert.match(pages[3].textContent,/o31/);
  const links=pages.at(-1).querySelectorAll('[data-link-row]');
  assert.match(links[0].textContent,/RL1 \/ S2.*RL2 \/ S3/);
  assert.match(links[1].textContent,/RL3 \/ S4.*RL4 \/ S5/);
 }finally{t.close();}
});
