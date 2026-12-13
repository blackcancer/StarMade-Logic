/** @fileoverview Paired revision drawings retain the native graph and mark both sides. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument} from '../src/index.js';
import {difference,revisionSvg} from '../web/projects.js';

test('visual comparison marks removals, additions, shared edits, reversed links and unchanged peers',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  let d=LogicDocument.create();
  for(let x=0;x<4;x++)d=d.addBlock({x,y:0,z:0},410);
  d=d.connect('n1','n2').connect('n1','n4');
  await t.open(d);click('projects');$('snapshot-title').value='<baseline>';click('make-snapshot');click('projects-close');
  const current=d.removeBlock('n3').disconnect(d.getEdges()[0].id).connect('n2','n1').addBlock({x:5,y:0,z:0},407).updateBlock('n1',{label:'Changed'});
  await t.open(current);click('projects');$('project-records').querySelector('[data-kind=snapshot] [data-compare]').click();
  assert(!$('compare-drawings').hidden);click('compare-drawings');
  assert($('comparison').open);
  const old=$('comparison-before'),now=$('comparison-after');
  assert.equal(old.querySelector('[data-block-id=n3]').dataset.change,'removed');
  assert.equal(now.querySelectorAll('[data-block-id][data-change=added]').length,1);
  assert.equal(old.querySelector('[data-block-id=n1]').dataset.change,'changed');
  assert.equal(now.querySelector('[data-block-id=n1]').dataset.change,'changed');
  assert(!now.querySelector('[data-block-id=n4]').dataset.change);
  assert.equal(old.querySelector('[data-wire][data-change=removed]').dataset.controllerId,'n1');
  assert.equal(now.querySelector('[data-wire][data-change=added]').dataset.controllerId,'n2');
  assert.equal(now.querySelectorAll('[data-wire][data-change]').length,1);
  assert.equal(old.firstChild.getAttribute('viewBox'),now.firstChild.getAttribute('viewBox'));
  assert.equal($('comparison-from').textContent,'<baseline>');
  assert(!old.querySelector('[tabindex]'));
  click('comparison-in');assert.equal(now.firstChild.style.width,'150%');
  click('comparison-out');assert.equal(old.firstChild.style.width,'100%');
  old.scrollLeft=32;old.scrollTop=41;t.event(old,'scroll');assert.equal(now.scrollLeft,32);assert.equal(now.scrollTop,41);
  now.scrollLeft=27;t.event(now,'scroll');assert.equal(old.scrollLeft,27);
  click('comparison-close');assert(!$('comparison').open);t.event('comparison','close');assert.equal(old.childElementCount+now.childElementCount,0);click('projects-close');
  assert.deepEqual(await t.project(),current.snapshot());
 }finally{t.close();}
});

test('duplicate pairs match stable ids first and large revisions keep all cables',()=>{
 const d=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},410).connect('n1','n2');
 const data=d.snapshot(),controllers=data.connections[0].controllers;
 controllers.unshift({...controllers[0],id:'duplicate'});
 const before=new LogicDocument(data);
 const delta=difference(d,before);
 assert.deepEqual([...delta.before.links],['duplicate']);
 for(let i=0;i<300;i++)controllers.push({...controllers[0],id:'more'+i});
 const large=new LogicDocument(data);
 const svg=revisionSvg(large);
 assert.equal((svg.match(/data-wire="true"/g)??[]).length,302);
 assert.match(svg,/adaptive/);
});

test('unrouted removed connections remain visible in the comparison error list',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  const d=LogicDocument.create().addBlock({x:0,y:0,z:0},410).addBlock({x:1,y:0,z:0},410).updateBlock('n2',{layout:{x:0,y:0}});
  const wired=d.connect('n1','n2');
  await t.open(wired);click('projects');$('snapshot-title').value='Overlapping';click('make-snapshot');click('projects-close');
  await t.open(d);click('projects');$('project-records').querySelector('[data-kind=snapshot] [data-compare]').click();
  click('compare-drawings');
  assert($('comparison-before').querySelector('[data-routing-error][data-change=removed]'));
 }finally{t.close();}
});
