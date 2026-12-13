/** @fileoverview Source geometry, identity/state binding and 2D analytical view regressions. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LogicDocument,exportSchematicSvg,writeProject} from '../src/index.js';
import {simulationDemo} from '../src/simulation/SimulationExample.js';
import {LogicSimulator} from '../src/simulation/LogicSimulator.js';
import {resolveBlockVisual,blockIconMarkup,createBlockIcon,visualCatalogue,logicSymbols} from '../src/visual/BlockVisualRegistry.js';
import {physicalLayers,exportLayerSvg,timelineData,exportTimelineSvg} from '../src/visual/AnalysisViews.js';

/** @param {number} type Native type. @param {boolean} [active=false] State. @returns {object} Structural block fixture. */
function block(type,active=false){return {type,active,label:'Memory output'};}

test('all source activation pairs share geometry rather than copying pixels',()=>{
  for(const [a,b] of [[427,428],[429,430],[433,434],[435,436],[437,438],[439,440],[441,442],[443,444],[445,446],[612,613]]){
    const left=logicSymbols.resolveTexture(a),right=logicSymbols.resolveTexture(b);
    assert.equal(left.key,right.key);assert.equal(left.geometrySha256,right.geometrySha256);
    assert.deepEqual(left.geometry,right.geometry);assert.notEqual(left.color,right.color);
  }
});
test('installation mapping resolves block types into actual face textures',()=>{
  const expected=[[405,'activation',427],[408,'and',437],[409,'or',435],[410,'not',433],[407,'timer',439],[406,'timer',439],[667,'line-chevron',441],[666,'round-marker',443],[668,'diamond-marker',445],[979,'crossed-arrows',612]];
  for(const [type,key,texture] of expected){const visual=resolveBlockVisual(block(type,true));assert.equal(visual.icon.key,key);assert.equal(visual.textureId,texture);}
});
test('native ON uses base texture; native OFF uses adjacent texture for flagged pairs',()=>{
  for(const type of [405,406,407,408,409,410,412,666,667,668,979]){
    const on=resolveBlockVisual(block(type,true)),off=resolveBlockVisual(block(type));
    assert.equal(off.textureId,on.textureId+1);assert.equal(on.icon.geometrySha256,off.icon.geometrySha256);
    assert.equal(on.icon.palette,'blue');assert.equal(off.icon.palette,'orange');
  }
});
test('fixed-color small button/activator never inherits the paired-state rule',()=>{
  for(const type of [399,993]){const on=resolveBlockVisual(block(type,true)),off=resolveBlockVisual(block(type));assert.equal(on.textureId,off.textureId);}
});
test('authoring labels and controller role never pick another icon',()=>{
  const a=resolveBlockVisual(block(405));
  assert.equal(a.icon.key,'activation');
  assert.equal(resolveBlockVisual({...block(405),label:'NOT <script>'}).icon.key,a.icon.key);
});
test('Display stays explicitly unmapped rather than borrowing the unrelated data-panel glyph',()=>{
  const v=resolveBlockVisual(block(479));assert.equal(v.status,'missing-symbol');assert.equal(v.textureId,377);assert.equal(v.icon,null);assert.match(v.reason,/377/);
  assert.match(blockIconMarkup(block(479)),/data-visual-status="missing-symbol"/);
});
test('unknown and multi-face visual identities are reported, not invented',()=>{
  assert.equal(resolveBlockVisual(block(8191)).status,'unknown-block');
  assert.equal(resolveBlockVisual(block(1286)).status,'multiple-faces');
  assert.equal(resolveBlockVisual(block(1286)).icon,null);
});
test('visual resolution rejects malformed inputs and never mutates authoring states',()=>{
  for(const type of [-1,8192,1.5,'405',NaN])assert.throws(()=>resolveBlockVisual(block(type)));
  assert.throws(()=>resolveBlockVisual(null));assert.throws(()=>resolveBlockVisual({type:405,active:1}));
  for(const size of [7,4097,1.5,NaN])assert.throws(()=>resolveBlockVisual(block(405),{size}));
  const source=block(405);const live=resolveBlockVisual(source,{active:true,size:512});assert.equal(live.icon.size,512);assert.equal(source.active,false);
  assert.ok(Object.isFrozen(live));assert.ok(Object.isFrozen(visualCatalogue()));assert.ok(Object.isFrozen(visualCatalogue()[0].textureIds));
});
test('inline icons embed smooth curves and no raster/external references',()=>{
  const svg=blockIconMarkup(block(409,true),{size:512,x:10,y:20});
  assert.match(svg,/viewBox="0 0 64 64"/);assert.match(svg,/data-symbol="or"/);
  assert.match(svg,/[CQ]/);assert.ok(!/image|crispEdges|pixelated|href=/.test(svg));assert.throws(()=>blockIconMarkup(block(405),{x:NaN}));
});
test('DOM fallback uses inert text rather than arbitrary source markup',()=>{
  const doc={createElement(){return {attributes:{},setAttribute(k,v){this.attributes[k]=v;},textContent:''};}};
  const icon=createBlockIcon(block(479),{document:doc});assert.equal(icon.textContent,'#479');assert.equal(icon.attributes['data-visual-status'],'missing-symbol');
  assert.throws(()=>createBlockIcon(block(405),{document:null}));
});
test('construction schematic embeds compact symbols, ports and identities only',()=>{
  const doc=simulationDemo();const before=writeProject(doc);const svg=exportSchematicSvg(doc);
  assert.equal((svg.match(/data-block-id=/g)||[]).length,9);assert.equal((svg.match(/data-schematic-symbol=/g)||[]).length,9);
  assert.match(svg,/data-symbol-kind="flip-flop"/);assert.ok(!svg.includes('sprites/'));assert.ok(!svg.includes('<image'));
  assert.ok(!svg.includes('data-state-label'));assert.ok(!svg.includes('initial text:'));
  assert.equal(writeProject(doc),before);
});
test('layer plans retain physical positions regardless of schematic moves',()=>{
  const doc=simulationDemo(),moved=doc.updateBlock('n1',{layout:{x:8000,y:9000}});
  assert.deepEqual(physicalLayers(doc),[0,3]);assert.equal(exportLayerSvg(doc,{layer:0}),exportLayerSvg(moved,{layer:0}));
  const svg=exportLayerSvg(doc,{layer:0});assert.equal((svg.match(/data-block-id=/g)||[]).length,3);assert.match(svg,/INITIAL authoring/);
});
test('layer live overlays never become the default construction export',()=>{
  const doc=simulationDemo();const initial=exportLayerSvg(doc),live=exportLayerSvg(doc,{states:[{blockId:'n1',active:true}]});
  assert.notEqual(initial,live);assert.match(live,/LIVE overlay/);assert.equal(exportLayerSvg(doc),initial);
});
test('layer errors and empty documents have explicit behavior',()=>{
  assert.throws(()=>physicalLayers({}));assert.throws(()=>exportLayerSvg(simulationDemo(),{layer:0.5}));
  assert.ok(exportLayerSvg(LogicDocument.create()).includes('0 blocks'));
  const data=simulationDemo().snapshot();data.blocks[0].position.x=2000;data.bounds.max.x=3000;assert.throws(()=>exportLayerSvg(new LogicDocument(data)));
});
test('timeline keeps same-timestamp transitions as distinct causal event columns',()=>{
  const doc=simulationDemo();const trace=[{event:7,at:0,blockId:'n1',before:{active:false},after:{active:true}},{event:8,at:0,blockId:'n1',before:{active:true},after:{active:false}}];
  const data=timelineData(doc,{trace,states:[],droppedTrace:0});assert.equal(data.columns.length,3);assert.deepEqual(data.rows[0].values,[false,true,false]);assert.deepEqual(data.columns.map(c=>c.at),[0,0,0]);
  assert.match(exportTimelineSvg(doc,{trace,states:[],droppedTrace:0}),/not elapsed time/);
});
test('omitted trace history remains unknown until a retained state change is observed',()=>{
  const doc=simulationDemo();const data=timelineData(doc,{states:[],droppedTrace:9,trace:[{event:10,at:4,blockId:'n1',before:{active:false},after:{active:true}}]});
  assert.deepEqual(data.rows[0].values,[null,true]);assert.deepEqual(data.rows[1].values,[null,null]);assert.equal(data.omitted,9);
});
test('timeline truncation applies preceding retained events before drawing baseline',()=>{
  const trace=[{event:1,at:0,blockId:'n1',before:{active:false},after:{active:true}},{event:2,at:2,blockId:'n1',before:{active:true},after:{active:false}}];
  const data=timelineData(simulationDemo(),{states:[],trace,droppedTrace:0},1);assert.deepEqual(data.rows[0].values,[true,false]);assert.equal(data.omitted,1);
});
test('timeline validation and no-session initial state are explicit',()=>{
  assert.throws(()=>timelineData({},null));for(const n of [0,501,1.5])assert.throws(()=>timelineData(simulationDemo(),null,n));
  assert.equal(timelineData(simulationDemo(),null).columns.length,1);
  const data=LogicDocument.create().snapshot();for(let i=0;i<101;i++)data.blocks.push({id:`b${i}`,position:{x:i,y:0,z:0},type:405,active:false,hp:127,orientation:0,extra:0,label:'',layout:{x:0,y:0}});
  data.bounds.max.x=101;assert.throws(()=>timelineData(new LogicDocument(data),null));
});
test('catalogue runtime and JSON data are kept synchronized',()=>{
  const json=JSON.parse(readFileSync(new URL('../assets/block-visual-catalogue.json',import.meta.url),'utf8'));
  assert.deepEqual(visualCatalogue(),json.blocks);assert.match(json.source.configSha256,/^[a-f0-9]{64}$/);
});

test('snapshot preview truncation is counted separately from retained-trace eviction',()=>{
  let doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
  const sim=new LogicSimulator(doc);for(let i=0;i<55;i++){sim.send('n1',Boolean(i%2));sim.step();}
  const snapshot=sim.snapshot();assert.equal(snapshot.trace.length,50);assert.equal(snapshot.droppedTrace,0);assert.equal(snapshot.traceOmittedFromSnapshot,5);
  const data=timelineData(doc,snapshot);assert.equal(data.omitted,5);assert.equal(data.rows[0].values[0],null);
  assert.equal(snapshot.trace[0].dispatchIndex,6);
});
test('internal gaps in retained dispatch order invalidate stale reconstructed states',()=>{
  const trace=[{event:1,dispatchIndex:1,at:0,blockId:'n1',before:{active:false},after:{active:true}},{event:3,dispatchIndex:3,at:0,blockId:'n4',before:{active:true},after:{active:false}}];
  const data=timelineData(simulationDemo(),{states:[],trace,droppedTrace:1});
  assert.deepEqual(data.rows[0].values,[null,true,null]);
});

test('layer textures follow playback and export embedded PNGs with one reference and the native name',()=>{
  const doc=simulationDemo(),before=writeProject(doc),png='data:image/png;base64,AA==';
  const appearance=(block,active)=>({name:'Native & Block',textureId:active?427:428,image:png});
  const initial=exportLayerSvg(doc,{appearance});
  const live=exportLayerSvg(doc,{appearance,states:[{blockId:'n1',active:true}]});
  assert.match(initial,/<image data-block-texture="428"/);
  assert.match(live,/<image data-block-texture="427"/);
  assert.match(live,/data-block-id="n1" data-active="true"/);
  assert.match(live,/Native &amp; Block #405/);assert.doesNotMatch(live,/data-symbol/);
  assert.equal(writeProject(doc),before);
  for(const image of [null,'https://remote.test/tile.png','javascript:alert(1)']){
    const svg=exportLayerSvg(doc,{appearance:()=>({name:'A very long native name that needs shortening',textureId:0,image})});
    assert.match(svg,/Texture unavailable/);assert.match(svg,/…/);assert.doesNotMatch(svg,/<image/);
  }
  const data=doc.snapshot();data.blocks[0].type=8191;
  assert.match(exportLayerSvg(new LogicDocument(data),{appearance:()=>null}),/Unknown block #8191/);
});

test('waveforms expose missing samples and empty digital lanes without inventing state',()=>{
  const trace=[{event:10,at:4,blockId:'n1',before:{active:false},after:{active:true}}];
  const svg=exportTimelineSvg(simulationDemo(),{trace,states:[],droppedTrace:9});
  assert.match(svg,/data-unknown="true"/);assert.match(svg,/unknown → ON/);
  assert.match(exportTimelineSvg(LogicDocument.create(),null),/No digital signals/);
});

test('waveform cursor does not invent a location outside retained history',()=>{
 const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
 const snapshot={states:[],trace:[],droppedTrace:0,cursor:99};
 assert.doesNotMatch(exportTimelineSvg(doc,snapshot),/data-playback-cursor/);
 assert.match(exportTimelineSvg(doc,{...snapshot,cursor:0}),/data-playback-cursor="0"/);
 assert.doesNotMatch(exportTimelineSvg(doc,{...snapshot,cursor:0,droppedTrace:3}),/data-playback-cursor/);
});
test('adjacent layer references overlap safely without becoming editing targets',()=>{
 const doc=LogicDocument.create().addBlock({x:1,y:0,z:0},405).addBlock({x:1,y:1,z:0},407).addBlock({x:1,y:-1,z:0},479).addBlock({x:-2,y:1,z:0},662).addBlock({x:2,y:3,z:0},405);
 const svg=exportLayerSvg(doc,{layer:0,adjacent:true});
 assert.equal((svg.match(/data-adjacent=/g)||[]).length,3);assert.equal(svg.match(/data-block-id=/g).length,1);
 assert.match(svg,/Y−1/);assert.match(svg,/Y\+1/);assert.match(svg,/X -2/);
 assert.doesNotMatch(exportLayerSvg(doc,{layer:0}),/data-adjacent/);
 const images=exportLayerSvg(doc,{layer:0,adjacent:true,states:[{blockId:'n2',active:true}],appearance:(block,on)=>({name:'Test',textureId:on?19:18,image:block.type===479?'https://invalid':'data:image/png;base64,AAAA'})});
 assert.match(images,/data-neighbour="n2"[^>]+data-active="true"[^>]*>[^]*?data-block-texture="19"/);
 assert.equal(images.match(/data-block-texture=/g).length,3);
 assert.doesNotMatch(images,/https:\/\/invalid/);assert.match(images,/opacity="0.55"/);
});
