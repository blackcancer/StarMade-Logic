/** @fileoverview Folding never merges physical contacts or modifies native links. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {network} from '../web/network.js';
import {appFixture} from './support/app-fixture.mjs';

function fixture(){
 const data=LogicDocument.create().addBlock({x:0,y:0,z:0},410).snapshot();
 data.blocks=Array.from({length:6},(_,x)=>({...data.blocks[0],id:'n'+(x+1),position:{x,y:0,z:0},layout:{x:200*x,y:0}}));
 data.nextId=1000;
 data.connections=[[0,1,1],[1,2,301],[2,3,1],[3,4,1],[4,5,1]].map(([from,to,count])=>({id:'g'+to,target:data.blocks[to].position,controllers:Array.from({length:count},(_,i)=>({id:'c'+to+'-'+i,position:data.blocks[from].position}))}));
 const group={name:'Logic <A>',colour:'#abcdef',note:'Feedback',collapsed:true};
 data.groups=[{...group,members:['n2','n3','n4','n5'],collapsed:false},{...group,members:['n2','n3','n4'],parent:0}];
 data.annotations=[{block:'n3',point:{x:0,y:90},text:'Internal'},{block:'n2',point:{x:0,y:90},text:'Pin'}];
 return data;
}
const plan=(document,detail=true)=>network({document,edges:document.getEdges(),byId:new Map(document.readOnly().blocks.map(b=>[b.id,b]))},detail);
test('adaptive folding retains real directions, nested membership and empty modules',()=>{
 const data=fixture(),doc=new LogicDocument(data),p=plan(doc);
 const xml=p.svg('all',null);
 assert.equal(p.routes.length,3);assert.match(xml,/data-module="1"/);assert.match(xml,/Logic &lt;A&gt;/);
 assert.doesNotMatch(xml,/data-block-id="n3"|data-annotation=/);
 assert.equal((xml.match(/data-interface=/g)||[]).length,2);
 assert.equal(p.nodes.get('n2').x,p.nodes.get('n4').x);
 assert(p.nodes.get('n4').y>p.nodes.get('n2').y);
 assert.deepEqual(p.routes.map(r=>[r.from.id,r.to.id]),[['n1','n2'],['n4','n5'],['n5','n6']]);
 assert.equal(p.routes[0].to.input[0],p.nodes.get('n2').x+14);
 assert.equal(p.routes[1].from.output[0],p.nodes.get('n4').x+106);
 assert.match(p.svg('in','n2'),/data-module="1"/);
 assert.doesNotMatch(p.svg('in','n2'),/data-interface="n4"/);
 assert.match(p.svg('out','n3'),/data-module="1"/);
 assert.doesNotMatch(p.svg('out','n3'),/data-interface=/);
 const siblings=fixture();siblings.groups.push({...siblings.groups[1],members:['n5']});
 const paired=plan(new LogicDocument(siblings));
 assert.equal((paired.svg('all').match(/data-module=/g)||[]).length,2);
 assert.equal(paired.routes.length,3);
 assert.equal(plan(doc,false).routes.length,305);
 data.groups[0].collapsed=true;
 const outer=plan(new LogicDocument(data));
 assert.equal(outer.routes.length,2);assert.doesNotMatch(outer.svg('all'),/data-module="1"/);
 data.groups[0].members=data.blocks.map(b=>b.id);
 const closed=plan(new LogicDocument(data));
 assert.equal(closed.routes.length,0);assert.match(closed.svg('all'),/data-module="0"/);
 assert.doesNotMatch(closed.svg('all'),/data-port=|data-block-id=/);
 assert.match(closed.svg('in','n3'),/data-module="0"/);
 data.groups[0].collapsed=data.groups[1].collapsed=false;
 assert.equal(plan(new LogicDocument(data)).routes.length,305);
 assert.deepEqual(doc.snapshot(),fixture());
});
test('adaptive interface supports selection, native wiring, expansion, undo and mixed drag selections',async()=>{
 const t=await appFixture(),{$,click,event,key}=t;
 try{
  const panel=$('diagram'),data=fixture();
  Object.defineProperties(panel,{clientWidth:{value:20000},clientHeight:{value:20000}});
  await t.open(new LogicDocument(data));click('link-detail');click('toggle-ribbon');
  assert($('band-actions').querySelector('[data-run=group-selection]'));
  const pin=id=>panel.querySelector('[data-interface='+id+']');
  assert(pin('n2').querySelector('[data-port=input]'));assert(!pin('n2').querySelector('[data-port=output]'));
  assert(pin('n4').querySelector('[data-port=output]'));assert(!pin('n4').querySelector('[data-port=input]'));
  event(pin('n4'),'pointerdown',{button:0,pointerId:6});assert(!panel.hasPointerCapture(6));
  event(pin('n4').querySelector('[data-port=output]'),'pointerdown',{button:0});
  event(panel.querySelector('[data-block-id=n6] [data-port=input]'),'pointerdown',{button:0});
  assert(panel.querySelector('[data-controller-id=n4][data-target-id=n6]'));click('undo');
  click('select-all');event(panel.querySelector('g[data-block-id=n1]'),'pointerdown',{button:0,pointerId:4,clientX:5,clientY:8});
  event(panel,'pointermove',{pointerId:4,clientX:40,clientY:55,altKey:true});key('Escape');
  key('Enter',{},panel.querySelector('[data-group-title="1"]'));
  assert(!pin('n2'));assert(panel.querySelector('[data-annotation]'));click('undo');
  assert(pin('n2'));assert.deepEqual(await t.project(),data);
  const narrow=fixture();narrow.blocks[5].layout.x=200000;
  await t.open(new LogicDocument(narrow));
  if($('link-detail').getAttribute('aria-pressed')!=='true')click('link-detail');
  click('fit');assert(panel.querySelector('[data-module]'));click('zoom-in');
  assert.deepEqual(t.errors,[]);
 }finally{t.close();}
});
