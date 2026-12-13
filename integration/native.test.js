/** @fileoverview Real native round trip for an automatically expanding workspace. */
import test from 'node:test';import assert from 'node:assert/strict';
import {LogicDocument,SmtplAdapter,moveBlocks} from '../src/index.js';import {loadDecoder} from '../scripts/load-decoder.mjs';
test('native export retains negative/outside-volume positions and every attached metadata key',async()=>{
 const adapter=new SmtplAdapter(await loadDecoder());let doc=LogicDocument.create('Free workspace').addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},479).connect('n1','n2').setInitialText('n2','Position preserved');
 const data=doc.snapshot();data.filters=[{position:{x:0,y:0,z:0},entries:[{type:5,count:3}]}];data.production=[{position:{x:0,y:0,z:0},type:5}];data.productionLimits=[{position:{x:0,y:0,z:0},limit:7}];data.fillUpFilters=[{position:{x:0,y:0,z:0},entries:[{type:5,count:2}]}];
 doc=moveBlocks(new LogicDocument(data),['n1','n2'],{x:-20,y:-4,z:200});const before=doc.snapshot(),read=adapter.read(adapter.write(doc));
 assert.deepEqual(read.snapshot().blocks.map(b=>b.position),before.blocks.map(b=>b.position));for(const key of ['texts','filters','production','productionLimits','fillUpFilters'])assert.deepEqual(read.snapshot()[key],before[key]);assert.deepEqual(read.getEdges().map(e=>[e.controller,e.target]),doc.getEdges().map(e=>[e.controller,e.target]));assert.deepEqual(doc.snapshot(),before);
});
test('a paired reference changes no SMTPL bytes and insertion rewrites one directed pair through the new block',async()=>{
 const adapter=new SmtplAdapter(await loadDecoder());
 const {insertOnCable}=await import('../src/commands/CircuitEdits.js');
 const d=LogicDocument.create().addBlock({x:0,y:-4,z:0},405).addBlock({x:2,y:-4,z:0},410)
  .addBlock({x:4,y:-4,z:0},409).connect('n1','n2').connect('n2','n1').connect('n1','n3');
 const edge=d.getEdges()[0],pair=d.setCrossReference(edge.id,true);
 assert.deepEqual(adapter.write(pair),adapter.write(d));
 const split=insertOnCable(pair,edge.id,407,{x:180,y:80});
 const decoded=adapter.read(adapter.write(split.document));
 assert.equal(decoded.blockAt({x:1,y:-4,z:0}).type,407);
 assert.deepEqual(decoded.getEdges().map(e=>[e.controller.x,e.target.x]).sort(),[[0,1],[0,4],[1,2],[2,0]]);
});
test('folding, framing and annotating preserve native bytes, reuse preserves internal data only',async()=>{
 const adapter=new SmtplAdapter(await loadDecoder());
 const {defineGroup,extractGroup}=await import('../src/commands/CircuitEdits.js');
 const d=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},479)
  .addBlock({x:2,y:0,z:0},407).setInitialText('n2','Test').connect('n1','n2').connect('n3','n1');
 const group=defineGroup(d,['n1','n2'],{name:'Interface',note:'Display',colour:'#112233',collapsed:true});
 assert.deepEqual(adapter.write(d),adapter.write(group));
 const saved=adapter.read(adapter.write(extractGroup(group,0).document));
 assert.equal(saved.blockCount,2);assert.equal(saved.initialText('n2'),'Test');
 assert.deepEqual(saved.getEdges().map(e=>[e.controller.x,e.target.x]),[[0,1]]);
});
