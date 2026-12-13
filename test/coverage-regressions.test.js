/** @fileoverview Explicit edge cases and dependency-corruption regressions. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {LogicDocument,removeBlocks,inspectPlacement,createBlockIcon,LogicSvgRegistry,createLogicSvgElement} from '../src/index.js';
import {LOGIC_SVG_MANIFEST} from '../assets/icons/logic/manifest.js';
import {analyzeRailTopology} from '../src/simulation/RailAnalysis.js';
import {inflateSync,deflateSync,inflateRawSync,deflateRawSync} from '../scripts/browser-zlib.js';
import {Buffer as BrowserBuffer} from '../scripts/browser-buffer.js';
import * as decoder from '../scripts/decoder-entry.mjs';
import '../scripts/browser-decoder-entry.js';
test('browser binary adapters retain real Decoder and compression contracts',()=>{
 const bytes=BrowserBuffer.from('native adapter round trip');
 assert.equal(inflateSync(deflateSync(bytes)).toString(),bytes.toString());assert.equal(inflateRawSync(deflateRawSync(bytes)).toString(),bytes.toString());
 assert.equal(globalThis.SML_BROWSER_DECODER.parseSmtpl,decoder.parseSmtpl);assert.equal(typeof decoder.BlueprintZip,'function');
});
test('selection deletion removes incident controllers but preserves unrelated edges',()=>{
 let doc=LogicDocument.create();for(let i=0;i<3;i++)doc=doc.addBlock({x:i,y:0,z:0},405);doc=doc.connect('n1','n3').connect('n2','n3');
 const remaining=removeBlocks(doc,['n1']);assert.equal(remaining.getEdges().length,1);assert.equal(remaining.getEdges()[0].controllerId,'n2');assert.equal(doc.getEdges().length,2);
 const broken=new Proxy(doc,{get(){throw new Error('damaged dependency');}});const diagnostic=inspectPlacement(broken,{x:0,y:0,z:0});assert.equal(diagnostic.valid,false);assert.equal(diagnostic.code,'E_FORMAT');
});
test('DOM icon rendering includes real resolved geometry and nested packaged shapes',()=>{
 const {document}=new JSDOM('').window;
 const icon=createBlockIcon({type:405,active:true},{document});assert.equal(icon.tagName,'svg');assert.equal(icon.getAttribute('data-active'),'true');
 const symbol=LOGIC_SVG_MANIFEST.symbols[0],saved=structuredClone(symbol.geometry.elements);
 try{symbol.geometry.elements=[{tag:'g',attributes:{},children:[{tag:'path',attributes:{d:'M0 0 L1 1'}}]}];const registry=new LogicSvgRegistry();const result=createLogicSvgElement(registry.resolveSymbol(symbol.key),{document});assert.equal(result.querySelectorAll('g > path').length,1);}finally{symbol.geometry.elements=saved;}
});
test('inconsistent packaged symbol mapping fails visibly instead of inventing geometry',()=>{
 const texture=LOGIC_SVG_MANIFEST.textures[0],key=texture.key;try{texture.key='absent-corrupt-symbol';const registry=new LogicSvgRegistry();assert.throws(()=>registry.resolveTexture(texture.textureId),/inconsistent/);}finally{texture.key=key;}
});
test('rail analysis rejects unsupported orientation values from corrupted document providers',()=>{
 class CorruptDocument extends LogicDocument{snapshot(){return {...super.snapshot(),blocks:[{id:'n1',type:662,orientation:-1,position:{x:0,y:0,z:0}}]};}}
 const doc=new CorruptDocument(LogicDocument.create().snapshot());assert.deepEqual(analyzeRailTopology(doc),{links:[],cycles:[],controllers:[]});
});
test('scenario runner reports an execution block even when the engine has no fault record',async()=>{
 const {LogicSimulator,runScenario}=await import('../src/index.js');const advance=LogicSimulator.prototype.advance;
 try{LogicSimulator.prototype.advance=()=>({processed:0,reason:'blocked'});const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);const result=runScenario(doc,{format:'starmade-logic-scenario',schemaVersion:2,timeUnit:'server-tick',name:'blocked',until:1,stimuli:[{at:0,blockId:'n1',active:true}],assertions:[{id:'a',at:1,blockId:'n1',active:true}],invariants:[]});assert.equal(result.status,'blocked');assert.match(JSON.stringify(result),/Execution blocked/);}finally{LogicSimulator.prototype.advance=advance;}
});
test('construction tool changes validate atomically without replacing existing settings',async()=>{
 const {constructionToolSettings}=await import('../src/interaction/ConstructionTool.js');const current={type:405,orientation:2,layer:3};
 assert.deepEqual(constructionToolSettings('place',current,'0','4'),{type:405,orientation:0,layer:4});assert.deepEqual(constructionToolSettings('select',current,'',''),current);
 assert.throws(()=>constructionToolSettings('unknown',current,'0','0'),/Unknown/);
 for(const type of [NaN,0,8192])assert.throws(()=>constructionToolSettings('place',{...current,type},'0','0'),/Orientation/);
 for(const [orientation,layer] of [['','0'],['1.5','0'],['-1','0'],['24','0'],['0',''],['0','1.5'],['0','-32769'],['0','32768']])assert.throws(()=>constructionToolSettings('place',current,orientation,layer),/Orientation/);
 assert.deepEqual(constructionToolSettings('place',current,'0','-1'),{type:405,orientation:0,layer:-1});assert.deepEqual(current,{type:405,orientation:2,layer:3});
});
