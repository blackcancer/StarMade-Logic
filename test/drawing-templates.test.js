/** @fileoverview Paper templates never transfer a signature or a document number. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';

test('named paper templates retain frame, brand and field layout across projects without copying approvals',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('drawing');
  const set=(key,v)=>{$('drawing-'+key).value=v;event('drawing-'+key,'input');};
  const page=()=>$('drawing-preview').firstChild;
  const title=()=>page().querySelector('[data-title-block]');
  const frame=()=>page().querySelector('[data-frame]');
  const qr=()=>title().querySelector('[data-project-qr]').getAttribute('href');
  const initial=qr();
  assert.equal(frame().getAttribute('stroke-width'),'7');
  assert.equal(page().querySelectorAll('[data-centre]').length,4);
  set('frame','plain');set('weight','5');set('brand','A&B <test>');
  set('column','46');set('caption','WORKSHOP');set('caption-value','Bench 4');
  assert.equal(frame().getAttribute('stroke-width'),'5');
  assert.equal(page().querySelectorAll('[data-zone-border]').length,0);
  assert(!title().querySelector('[data-logic-mark]'));assert(!title().querySelector('test'));
  assert.match(title().textContent,/A&B <test>/);assert.match(title().textContent,/WORKSHOPBench 4/);
  assert.equal(title().querySelector('[data-field=OWNER]').getAttribute('width'),'460');
  assert.equal(qr(),initial);
  set('author','Ada');set('owner','Factory');set('approved','PRIVATE');set('number','123');
  set('template-name',' Studio ');click('drawing-store');
  const raw=window.localStorage.getItem('sml.drawing.templates.v1');
  assert(!raw.includes('PRIVATE'));assert(!raw.includes('123'));
  click('drawing-close');click('drawing');
  assert.equal($('drawing-template').options[1].textContent,'Studio');
  set('number','456');set('status','Review');set('approved','Bob');
  $('drawing-template').value='0';event('drawing-template','change');
  assert.equal($('drawing-number').value,'456');assert.equal($('drawing-status').value,'Review');
  assert.equal($('drawing-approved').value,'Bob');assert.equal($('drawing-owner').value,'Factory');
  click('drawing-next');
  assert.equal(title().querySelector('[data-field=OWNER]').getAttribute('width'),'460');
  assert.equal(qr(),initial);assert.match(title().textContent,/Bench 4/);
  click('drawing-svg');assert.match(await t.downloads.at(-1).text(),/A&amp;B &lt;test&gt;/);
  set('frame','centres');assert.equal(page().querySelectorAll('[data-centre]').length,4);
  assert(!page().querySelector('[data-zone]'));assert.equal(page().querySelectorAll('[data-side]').length,4);
  click('drawing-defaults');click('drawing-close');click('drawing');
  assert.equal($('drawing-frame').value,'centres');assert.equal($('drawing-brand').value,'A&B <test>');
  assert.equal($('drawing-approved').value,'');
  set('template-name','Second');click('drawing-store');
  assert.equal($('drawing-template').options.length,3);
  set('template-name','Studio');set('brand','Revised');click('drawing-store');
  assert.equal($('drawing-template').options.length,3);
  $('drawing-template').value='';event('drawing-template','change');assert($('drawing-forget').disabled);
  $('drawing-template').value='0';event('drawing-template','change');
  click('drawing-forget');assert.equal($('drawing-template').options.length,2);
  click('drawing-reset-layout');assert.equal($('drawing-frame').value,'standard');
  assert.equal(frame().getAttribute('stroke-width'),'7');assert(title().querySelector('[data-logic-mark]'));
  assert.equal(page().querySelectorAll('[data-side]').length,16);
  assert.equal($('drawing-owner').value,'Factory');
  click('drawing-close');await t.open(LogicDocument.create('New sheet'));
  $('ui-language').value='fr';event('ui-language','change');click('drawing');
  assert.equal($('drawing-layout').querySelector('summary').textContent,'Cadre et cartouche');
  $('drawing-template').value='0';event('drawing-template','change');
  assert.equal($('drawing-title').value,'New sheet');
  assert.equal($('drawing-author').value,'Ada');
  assert.equal($('drawing-approved').value,'');
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});
test('unknown saved geometry and unavailable storage cannot break paper output',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  window.localStorage.setItem('sml.drawing.templates.v1','{}');
  window.localStorage.setItem('sml.drawing.v1',JSON.stringify({frame:'bad',column:'-10',weight:'54'}));
  click('drawing');
  assert.equal($('drawing-frame').value,'standard');assert($('drawing-preview').querySelector('[data-zone]'));
  assert.equal($('drawing-template').options.length,1);
  click('drawing-store');assert.equal($('drawing-template').options.length,1);
  click('drawing-close');
  window.localStorage.setItem('sml.drawing.templates.v1','[null,{"name":1},{}]');
  click('drawing');assert.equal($('drawing-template').options.length,1);click('drawing-close');
  Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('Storage disabled');}});
  click('drawing');$('drawing-template-name').value='New';click('drawing-store');
  assert.equal($('drawing-template').options.length,1);
  assert.match($('drawing-template-status').textContent,/Storage/);
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});
