/** @fileoverview Decoder adapter contract tests using a synthetic port, not a native binary codec. */
'use strict';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LogicDocument,SmtplAdapter,readProject,writeProject,LogicError } from '../src/index.js';
import { syntheticPort,fixture } from './helpers.js';

/** @param {()=>unknown} callback Failing operation. @param {string} code Expected code. @returns {void} */
function fails(callback,code) { assert.throws(callback,error=>error instanceof LogicError && error.code===code); }

/** @returns {{sdk:object,observations:object,template:object}} Rich public-SDK contract fixture. */
function richTemplate() {
  const template={version:5,minX:100,minY:200,minZ:300,maxX:110,maxY:210,maxZ:310,
    pieces:[{x:0,y:0,z:0,type:405,hp:127,active:true,orientation:12},{x:1,y:0,z:0,type:479,hp:7,active:false,orientation:5}],
    connections:[],texts:new Map(),filters:[],production:[],productionLimits:[],fillUpFilters:[]};
  const {sdk,observations}=syntheticPort(template);
  const from=sdk.templatePositionKey({x:0,y:0,z:0}); const target=sdk.templatePositionKey({x:1,y:0,z:0}); const external=sdk.templatePositionKey({x:-20,y:0,z:0});
  template.connections=[{from:target,targets:[from,external,from]},{from:external,targets:[]}];
  template.texts=new Map([[target,'\0文😀'],[external,'orphan']]);
  template.filters=[{position:target,entries:[{type:7,count:11}]}];
  template.production=[{position:target,type:8}]; template.productionLimits=[{position:target,limit:88}];
  template.fillUpFilters=[{position:target,entries:[{type:9,count:12}]}];
  return {sdk,observations,template};
}

test('complete decoded-template -> project -> decoded-template conservation including inverse direction',()=>{
  const {sdk,template}=richTemplate(); const adapter=new SmtplAdapter(sdk);
  const document=adapter.fromTemplate(template,'Round trip');
  const first=document.getEdges()[0]; assert.equal(first.controllerId,'n1'); assert.equal(first.targetId,'n2');
  assert.equal(document.getEdges()[1].controllerId,null); assert.equal(document.snapshot().connections[1].controllers.length,0);
  const exported=adapter.toTemplate(readProject(writeProject(document)));
  assert.deepEqual(exported,{...template,pieces:template.pieces.map(piece=>({...piece,extra:0}))});
  assert.equal(document.snapshot().bounds.min.x,100); assert.equal(document.block('n1').position.x,0);
});

test('read/write delegate binary work exclusively to the injected Decoder port',()=>{
  const {sdk,observations}=richTemplate(); const adapter=new SmtplAdapter(sdk);
  const document=adapter.read(Uint8Array.of(1)); assert.equal(document.name,'Imported template'); assert.equal(observations.reads,1);
  assert.deepEqual(adapter.write(document),Uint8Array.of(17,42)); assert.equal(observations.writes,1);
  fails(()=>adapter.read(new Uint8Array()),'E_FORMAT'); fails(()=>adapter.read('data'),'E_FORMAT');
});

test('optional SDK metadata sections default to empty; the source version is retained',()=>{
  const {sdk,template}=richTemplate(); delete template.filters; delete template.production; delete template.productionLimits; delete template.fillUpFilters;
  const document=new SmtplAdapter(sdk).fromTemplate(template); assert.deepEqual(document.snapshot().productionLimits,[]); assert.equal(document.snapshot().templateVersion,5);
});

test('missing SDK exports or invalid template roots fail explicitly',()=>{
  fails(()=>new SmtplAdapter(null),'E_DEPENDENCY'); fails(()=>new SmtplAdapter({}),'E_DEPENDENCY');
  const {sdk}=richTemplate(); const adapter=new SmtplAdapter(sdk);
  fails(()=>adapter.fromTemplate(null),'E_FORMAT'); fails(()=>adapter.fromTemplate({}),'E_FORMAT');
  fails(()=>adapter.toTemplate({}),'E_FORMAT');
});

test('native position keys must be bigint and round-trip without truncation',()=>{
  const {sdk,template}=richTemplate(); template.connections[0].from='1'; fails(()=>new SmtplAdapter(sdk).fromTemplate(template),'E_FORMAT');
  const second=richTemplate(); const key=second.sdk.templatePositionKey.bind(second.sdk);
  second.sdk.templatePositionKey=point=>key(point)+100n;
  fails(()=>new SmtplAdapter(second.sdk).fromTemplate(second.template),'E_DATA_LOSS');
  const third=richTemplate(); third.sdk.templatePositionKey=()=>1;
  fails(()=>new SmtplAdapter(third.sdk).toTemplate(fixture()),'E_DEPENDENCY');
});

test('native-profile and source-version changes are explicit, never automatic',()=>{
  const {sdk}=richTemplate(); const adapter=new SmtplAdapter(sdk);
  const data=fixture().snapshot(); data.templateVersion=6; const version6=new LogicDocument(data);
  fails(()=>adapter.toTemplate(version6),'E_UNSUPPORTED'); assert.equal(adapter.toTemplate(version6,{targetVersion:5}).version,5);
  data.profile='unknown-profile'; fails(()=>adapter.toTemplate(new LogicDocument(data),{targetVersion:5}),'E_UNSUPPORTED');
  fails(()=>adapter.toTemplate(fixture(),{targetVersion:0}),'E_RANGE');
});

test('lossy version conversion is rejected before any writer call',()=>{
  const {sdk,template,observations}=richTemplate(); const adapter=new SmtplAdapter(sdk); const document=adapter.fromTemplate(template);
  fails(()=>adapter.write(document,{targetVersion:1}),'E_DATA_LOSS');
  fails(()=>adapter.write(document,{targetVersion:2}),'E_DATA_LOSS');
  fails(()=>adapter.write(document,{targetVersion:4}),'E_DATA_LOSS');
  assert.equal(observations.writes,0);
  for(const patch of [{type:2048},{hp:128},{extra:1}]) fails(()=>adapter.write(fixture().updateBlock('n1',patch)),'E_DATA_LOSS');
  let clean=fixture().setInitialText('n2',null); assert.equal(adapter.toTemplate(clean,{targetVersion:1}).version,1);
  clean=clean.updateBlock('n1',{hp:255,orientation:15}); assert.equal(adapter.toTemplate(clean,{targetVersion:3}).pieces[0].hp,255);
  fails(()=>adapter.toTemplate(clean.updateBlock('n1',{orientation:16}),{targetVersion:3}),'E_DATA_LOSS');
});

test('native modified UTF byte ceiling is enforced, not just character count',()=>{
  const {sdk}=richTemplate(); const adapter=new SmtplAdapter(sdk);
  adapter.toTemplate(fixture().setInitialText('n2','a'.repeat(65535)));
  adapter.toTemplate(fixture().setInitialText('n2','中'.repeat(21845)));
  fails(()=>adapter.toTemplate(fixture().setInitialText('n2','中'.repeat(21846))),'E_RANGE');
});

test('document layout and labels never contaminate SDK binary inputs',()=>{
  const {sdk}=richTemplate(); const adapter=new SmtplAdapter(sdk); const before=fixture();
  const after=before.updateBlock('n1',{layout:{x:800,y:-200},label:'Long custom label'});
  assert.deepEqual(adapter.toTemplate(before),adapter.toTemplate(after));
});
