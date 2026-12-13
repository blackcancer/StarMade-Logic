/** @fileoverview Large continuous schematic geometry and cancellation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument,SmtplAdapter} from '../src/index.js';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {network} from '../web/network.js';

test('continuous 1-bit memory draws every endpoint and reserves obstacle-free tracks',async()=>{
 const doc=new SmtplAdapter(await loadDecoder()).read(new Uint8Array(await readFile('test/fixtures/starmadedock/1-bit-memory.smtpl')),'Memory');
 const edges=doc.getEdges(),index={edges,byId:new Map(doc.readOnly().blocks.map(b=>[b.id,b]))};
 const plan=network(index),svg=plan.svg('all',null);
 assert.equal(plan.nodes.size,1871);
 assert.equal(plan.routes.length,7753);
 assert.deepEqual([...svg.matchAll(/data-wire="true" data-edge-id="([^"]+)"/g)].map(m=>m[1]),edges.map(e=>e.id));
 assert.equal((plan.svg('out','n1155').match(/data-wire="/g)||[]).length,257);
 assert.equal((plan.svg('in','n1611').match(/data-wire="/g)||[]).length,256);
 for(const {edge,points} of plan.routes){
  const from=plan.nodes.get(edge.controllerId),to=plan.nodes.get(edge.targetId);
  assert.deepEqual(points[0],from.output);assert.deepEqual(points.at(-1),to.input);
  for(const node of plan.nodes.values()){
   if(node===from||node===to)continue;
   for(let i=2;i<points.length-1;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    if(Math.max(x,u)>node.x&&Math.min(x,u)<node.x+120&&Math.max(y,v)>node.y&&Math.min(y,v)<node.y+72)assert.fail(edge.id+' crosses '+node.id);
   }
  }
 }
});

test('large plan handles external endpoints, filtered sheets, overview and interruptible rendering',async()=>{
 const data=LogicDocument.create().addBlock({x:0,y:0,z:0},410).snapshot();
 data.blocks=Array.from({length:25},(_,i)=>({...data.blocks[0],id:'n'+(i+1),position:{x:i,y:0,z:0},active:i===0,layout:{x:i*200,y:0}}));
 data.nextId=10000;
 data.connections=[{id:'a',target:{x:0,y:0,z:0},controllers:Array.from({length:301},(_,i)=>({id:'c'+i,position:{x:i===300?601:1+i%24,y:0,z:0}}))},
  {id:'b',target:{x:600,y:0,z:0},controllers:[{id:'ext',position:{x:601,y:0,z:0}},{id:'ext2',position:{x:601,y:0,z:0},colour:'#123456'}]}];
 const t=await appFixture(),{$,click,event}=t;
 try{
  const panel=$('diagram'),frames=new Map();let seq=0;
  window.requestAnimationFrame=cb=>{frames.set(++seq,cb);return seq;};
  window.cancelAnimationFrame=key=>frames.delete(key);
  Object.defineProperties(panel,{clientWidth:{value:20000,configurable:true},clientHeight:{value:20000,configurable:true}});
  await t.open(new LogicDocument(data));click('link-map');
  assert(panel.querySelector('[data-network]'));assert.match(panel.textContent,/EXT 601/);
  assert.equal(panel.querySelectorAll('[data-wire]').length,160);
  const step=()=>{const [key,cb]=frames.entries().next().value;frames.delete(key);cb();};
  step();assert.equal(panel.querySelectorAll('[data-wire]').length,303);
  event(panel,'scroll');step();assert.equal(panel.querySelectorAll('[data-wire]').length,160);
  click('zoom-in');click('zoom-out');
  click('focus-selection');
  event(panel.querySelector('[data-block-id=n1]'),'pointerdown',{button:0});
  $('link-direction').value='in';event('link-direction','change');
  assert.equal(panel.querySelectorAll('[data-block-id]').length,25);
  click('svg');await t.flush();
  assert.equal((await t.downloads.at(-1).text()).match(/data-wire="true"/g).length,301);
  $('block-list').children[1].click();assert.equal(panel.querySelectorAll('[data-wire]').length,0);
  $('link-direction').value='out';event('link-direction','change');
  assert.equal(panel.querySelectorAll('[data-wire]').length,13);
  event('network-peer','change');
  $('network-peer').value='n1';event('network-peer','change');
  assert.equal($('link-direction').value,'in');
  assert($('network-peer').lastChild.disabled);
  $('network-peer').value='n2';event('network-peer','change');
  assert.equal($('link-direction').value,'out');
  click('clear-selection');
  Object.defineProperties(panel,{clientWidth:{value:200},clientHeight:{value:200}});
  click('fit');assert.equal(panel.querySelectorAll('rect[data-block-id]').length,25);
  $('block-list').firstChild.click();click('fit');
  assert.equal(panel.querySelector('rect[data-block-id=n1]').getAttribute('fill'),'#efc66f');
  click('link-map');assert(!panel.querySelector('[data-network]'));
  assert.equal(frames.size,0);event(panel,'scroll');assert.equal(frames.size,0);
 }finally{t.close();}
});

test('twenty thousand parallel and reciprocal links receive separate tracks and keep their identities',()=>{
 const byId=new Map(['a','b'].map((id,i)=>[id,{id,type:405,layout:{x:0,y:i*300}}]));
 const edges=Array.from({length:20000},(_,i)=>({id:'c'+i,controllerId:i%2?'a':'b',targetId:i%2?'b':'a'}));
 const plan=network({edges,byId});
 assert.equal(new Set(plan.routes.map(r=>r.points[3][1])).size,edges.length);
 assert.equal(plan.routes.at(-1).edge.id,'c19999');
});
