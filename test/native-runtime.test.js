/** @fileoverview Native lifecycle and scene contract with real SDK geometry and isolated GPU I/O. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {workbenchDOM,settle} from './support/dom.mjs';
import {createNativeWorkbench} from '../web/native/runtime.js';
import {gpu} from './support/gpu-three.mjs';
import {calls as materialCalls} from './support/gpu-material.mjs';
import * as THREE from '../vendor/sdk/three/build/three.module.js';
import {TGALoader} from '../vendor/sdk/three/addons/loaders/TGALoader.js';
import {LogicDocument} from '../src/index.js';
const entries=[{id:405},{id:479,connection:false},{id:662,style:6},{id:1,transparent:true,animated:true},{id:2,style:9},{id:3,lod:'detailed'},{id:4,texture:1024},{id:5,style:0},{id:6,style:1},{id:7,style:2}];
const xml='<Config>'+entries.map(v=>`<Block type="${v.id}" name="Block ${v.id}" textureId="${v.texture??0}" icon="0"><LogicBlock>${v.id===405}</LogicBlock><Animated>${!!v.animated}</Animated><BlockStyle>${v.style??0}</BlockStyle><DrawLogicConnection>${v.connection!==false}</DrawLogicConnection><Transparency>${!!v.transparent}</Transparency><LodShape>${v.lod??''}</LodShape></Block>`).join('')+'</Config>';
async function setup({defaults=false,icons=[]}={}){
 const env=await workbenchDOM(),saved=new Map(),errors=[],actions=[],selections=[],hover=[],infos=[],frames=new Map();let frameId=0;
 const set=(key,value)=>{saved.set(key,globalThis[key]);globalThis[key]=value;};
 gpu.renderError=null;gpu.textureError=null;gpu.textures=[];materialCalls.length=0;
 set('devicePixelRatio',3);set('requestAnimationFrame',fn=>{const id=++frameId;frames.set(id,fn);return id;});set('cancelAnimationFrame',id=>frames.delete(id));
 let observer;set('ResizeObserver',class{constructor(fn){observer=this;this.callback=fn;}observe(){this.callback();}disconnect(){this.disconnected=true;}});
 set('Image',class{naturalWidth=2048;naturalHeight=2048;async decode(){if(this.src==='bad')throw new Error('broken icon');}});set('FontFace',class{async load(){return this;}});document.fonts={add(){},delete(){},ready:Promise.resolve()};
 set('fetch',async url=>({ok:url!=='bad',status:404,text:async()=>url==='config'?xml:'',json:async()=>({'data/shader/scanline/scanline.frag.glsl':'void main(){gl_FragColor=vec4(1.0);}'})}));
 const p=env.dom.window.HTMLElement.prototype;p.setPointerCapture=function(){};p.releasePointerCapture=function(){};
 env.dom.window.HTMLCanvasElement.prototype.getContext=()=>({measureText:text=>({width:text.length*6,fontBoundingBoxAscent:10,fontBoundingBoxDescent:2}),scale(){},strokeText(){},fillText(){}});
 env.dom.window.HTMLCanvasElement.prototype.toDataURL=()=> 'data:image/png;base64,frame';
 const originalTga=TGALoader.prototype.loadAsync;TGALoader.prototype.loadAsync=async()=>new THREE.Texture();
 const mount=env.$('native-viewport');Object.defineProperty(mount,'clientWidth',{value:800});Object.defineProperty(mount,'clientHeight',{value:600});
 const manifest={config:'config',types:'types',shaders:'shaders',tileSize:128,iconSheets:icons,textures:[{layer:0,url:'atlas',normal:'normal.tga'},{layer:1,url:'atlas1',normal:'normal',normalFormat:'tga'},{layer:2,url:'atlas2'},{layer:3,url:'atlas3'}],overlay:'overlay',backgrounds:{blue:'blue',red:'red',green:'green',yellow:'yellow',purple:'purple'},fonts:{regular:'regular',bold:'bold'},fontFamily:'Fixture'};
 let verdict={valid:true,message:'free'};
 const options={mount,manifest,onSelect:(...args)=>selections.push(args),onInfo:value=>infos.push(value),onError:error=>errors.push(error)};
 if(!defaults)Object.assign(options,{onAction:value=>actions.push(value),onHover:value=>hover.push(value),onInspectPlacement:()=>verdict,onCatalogue:value=>infos.push(value)});
 const event=(name,values={})=>{const ev=new env.dom.window.Event(name,{bubbles:true,cancelable:true});Object.assign(ev,{pointerId:1,button:0,clientX:400,clientY:300,...values});gpu.renderer.domElement.dispatchEvent(ev);return ev;};
 return {...env,options,manifest,errors,actions,selections,hover,infos,mount,event,frames,get observer(){return observer;},verdict:value=>{verdict=value;},nextFrame(){const entry=frames.entries().next().value;if(entry){frames.delete(entry[0]);entry[1]();}},close(){gpu.renderError=null;TGALoader.prototype.loadAsync=originalTga;env.close();for(const [key,value] of saved)if(value===undefined)delete globalThis[key];else globalThis[key]=value;}};
}
function circuit(){return LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:3,y:0,z:0},1).connect('n1','n2');}
test('native geometry updates, visibility, selection and cleanup preserve the authoring document',async()=>{
 const t=await setup({icons:[{layer:0,url:'good'},{layer:0,url:'duplicate'},{layer:32,url:'bad'},{layer:1,url:'bad'}]});let view;
 try{
  view=await createNativeWorkbench(t.options);assert.equal(gpu.renderer.ratio,2);assert.equal(view.catalogue().warnings.length,3);assert.equal(view.diagnostics().catalogueBlocks,entries.length);view.setTool();view.setTool({mode:'place'});view.focus();view.select(null);view.setVisible(false);assert.equal(view.screenPoint('missing'),null);
  const doc=circuit(),before=doc.snapshot();view.update(doc,null);view.select('n1',['n1','n2','missing']);view.select('n2');view.select(null);assert.equal(view.diagnostics().nativeBlocks,2);assert.equal(view.diagnostics().connections,1);assert.equal(view.diagnostics().geometryBuilds,2);assert.equal(view.diagnostics().connectionBuilds,1);
  view.update(doc,null);assert.equal(view.diagnostics().geometryBuilds,2);view.update(doc,{states:[{blockId:'n1',active:true}]});assert.equal(view.diagnostics().geometryBuilds,3);
  view.update(doc.moveBlock('n2',{x:4,y:0,z:0}),null);assert.equal(view.diagnostics().geometryBuilds,3);assert.equal(view.diagnostics().connectionBuilds,2);assert.deepEqual(doc.snapshot(),before);
  view.focus('n1');assert(Number.isFinite(view.screenPoint('n1').x));view.zoom(.8);view.connections(false);assert.equal(view.diagnostics().connectionsVisible,false);view.connections(true);view.setVisible(true);t.nextFrame();assert(view.diagnostics().rendered>=2);assert(materialCalls.some(c=>c[0]==='mvp'));
  assert.match(view.capture(),/^data:image\/png/);view.update(doc.removeBlock('n2'),null);assert.equal(view.diagnostics().nativeBlocks,1);assert.equal(view.diagnostics().connections,0);view.update(LogicDocument.create(),null);view.focus();
  view.update(doc,null);view.update(doc.updateBlock('n1',{type:1}),null);view.select('n1');view.setVisible(true);const scheduled=[...t.frames.values()][0];view.dispose();scheduled();view.dispose();t.observer.callback();assert(gpu.renderer.disposed);assert(gpu.renderer.contextLost);assert.equal(t.mount.children.length,0);assert.throws(()=>view.update(doc,null),/disposed/);
 }finally{view?.dispose();t.close();}
});
test('native startup and shader/render failures are explicit and release partial resources',async()=>{
 for(const failure of ['http','texture','font','shader','draw']){
  const t=await setup();let view;
  try{
   if(failure==='http')t.manifest.config='bad';if(failure==='texture')gpu.textureError=new Error('texture failed');if(failure==='font')globalThis.FontFace=class{async load(){throw new Error('font failed');}};
   if(['http','texture','font'].includes(failure)){await assert.rejects(()=>createNativeWorkbench(t.options),/HTTP|texture|font/);assert.equal(t.mount.children.length,0);continue;}
   view=await createNativeWorkbench(t.options);view.update(circuit(),null);
   if(failure==='shader'){gpu.renderer.debug.onShaderError({getProgramInfoLog:()=>'',getShaderInfoLog:()=> 'compile'},0,1,2);assert.equal(view.diagnostics().shaderErrors.length,1);assert.throws(()=>view.update(circuit(),null),/shader failure/);assert.throws(()=>view.capture(),/unavailable/);view.setVisible(true);assert.equal(t.frames.size,0);}
   else{gpu.renderError=new Error('draw failed');view.setVisible(true);assert.match(t.errors.at(-1).message,/draw failed/);}
  }finally{view?.dispose();t.close();}
 }
});
test('native geometry refuses unsupported types, models, atlases, orientations and excessive scenes',async()=>{
 const t=await setup();let view;try{
  view=await createNativeWorkbench(t.options);
  for(const type of [8191,2,3,4])assert.throws(()=>view.update(LogicDocument.create().addBlock({x:0,y:0,z:0},type),null),/no type|detailed native model|Missing native texture/);
  const huge={snapshot:()=>({blocks:Array(10001).fill({})})};assert.throws(()=>view.update(huge,null),/10,000/);
  for(const state of [{mode:'bad'},{type:-1},{type:8192},{type:1.5},{orientation:-1},{orientation:24},{layer:-32769},{layer:32768}])assert.throws(()=>view.setTool(state),/Unknown|Invalid/);
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405).updateBlock('n1',{orientation:23});const allocate=THREE.BufferGeometry.prototype.setAttribute;try{THREE.BufferGeometry.prototype.setAttribute=function(){throw new Error('allocation failed');};assert.throws(()=>view.update(doc,null),/allocation failed/);}finally{THREE.BufferGeometry.prototype.setAttribute=allocate;}assert.equal(t.mount.querySelectorAll('canvas').length,1);view.update(circuit(),null);assert.equal(view.diagnostics().nativeBlocks,2);
 }finally{view?.dispose();t.close();}
});
test('Display panels update text without rebuilding geometry and release removed panels',async()=>{
 const t=await setup();let view;try{
  view=await createNativeWorkbench(t.options);let doc=LogicDocument.create().addBlock({x:0,y:0,z:0},479).setInitialText('n1','initial');view.update(doc,null);view.setVisible(true);assert.equal(view.diagnostics().displays,1);assert.equal(view.diagnostics().displayTexts[0].text,'initial');
  view.update(doc,{states:[{blockId:'n1',active:false,text:'runtime'}]});assert.equal(view.diagnostics().geometryBuilds,1);assert.equal(view.diagnostics().panelBuilds,1);assert.equal(view.diagnostics().displayTexts[0].text,'runtime');t.nextFrame();
  view.update(doc,{states:[{blockId:'n1',active:false,text:null}]});assert.equal(view.diagnostics().displayTexts[0].text,'initial');
  doc=doc.moveBlock('n1',{x:1,y:0,z:0});view.update(doc,{states:[{blockId:'n1',active:true,text:'moved'}]});assert.equal(view.diagnostics().panelBuilds,2);
  view.update(doc.updateBlock('n1',{type:405}),null);assert.equal(view.diagnostics().displays,0);view.update(doc.setInitialText('n1',null),null);assert.equal(view.diagnostics().displayTexts[0].text,null);
  view.update(LogicDocument.create(),null);assert.equal(view.diagnostics().displays,0);
  view.update(doc,null);const original=envCanvas(t).getContext;envCanvas(t).getContext=()=>null;
  try{assert.throws(()=>view.update(doc.moveBlock('n1',{x:2,y:0,z:0}),null),/2D canvas/);}finally{envCanvas(t).getContext=original;}
  view.update(doc,null);assert.equal(view.diagnostics().displays,1);
 }finally{view?.dispose();t.close();}
});
function envCanvas(t){return t.dom.window.HTMLCanvasElement.prototype;}
test('native pointer commands commit on release, while dragging and cancellation remain navigation',async()=>{
 const t=await setup();let view;const intersect=THREE.Raycaster.prototype.intersectObjects;let hit=true,normal=new THREE.Vector3(1,0,0),index=0;
 THREE.Raycaster.prototype.intersectObjects=function(targets){const object=targets.filter(v=>v.userData.blockId)[index];return hit&&object?[{object,face:normal?{normal}:undefined}]:[];};
 try{
  view=await createNativeWorkbench(t.options);t.event('pointerdown');view.setVisible(true);t.event('pointerdown');view.update(circuit(),null);
  t.event('pointerdown',{isPrimary:false});t.event('pointerup');assert.equal(t.selections.length,0);
  t.event('contextmenu',{detail:0,clientX:0,clientY:0});assert.equal(t.actions.at(-1).mode,'context');t.event('contextmenu',{detail:1});t.event('auxclick');
  const click=(options={})=>{t.event('pointerdown',options);t.event('pointerup',options);};
  click();assert.equal(t.selections.at(-1)[0],'n1');click({ctrlKey:true});assert.deepEqual(t.selections.at(-1),['n1',{toggle:true}]);click({metaKey:true});click({shiftKey:true});
  click({button:1});assert.equal(t.actions.at(-1).mode,'sample');click({button:2});assert.equal(t.actions.at(-1).blockId,'n1');
  t.event('pointerdown',{button:2});index=1;t.event('pointerup',{button:2});assert.equal(t.actions.at(-1).blockId,null);index=0;
  hit=false;click();assert.deepEqual(t.selections.at(-1),[null]);click({button:1});click({ctrlKey:true});hit=true;
  const count=t.selections.length;t.event('pointerdown');t.event('pointermove',{clientX:450});t.event('pointermove');t.event('pointerup');assert.equal(t.selections.length,count);
  for(const type of ['pointercancel','wheel','lostpointercapture']){t.event('pointerdown');t.event(type);await new Promise(r=>setTimeout(r,2));t.event('pointerup');assert.equal(t.selections.length,count);}
  t.event('pointerdown',{pointerType:'touch',pageX:400,pageY:300});t.event('pointerdown',{pointerId:2,pointerType:'touch',pageX:420,pageY:300});t.event('pointerup',{pointerId:2,pointerType:'touch'});t.event('pointerup',{pointerType:'touch'});
  t.event('pointerleave');t.event('pointerdown');t.event('pointerleave');window.dispatchEvent(new Event('blur'));t.event('pointerup');
  view.setTool({mode:'connect'});t.event('pointermove');click();assert.equal(t.actions.at(-1).mode,'connect');hit=false;click();hit=true;
  view.setTool({mode:'place',type:405});t.event('pointermove');assert.deepEqual(view.diagnostics().preview,{x:1,y:0,z:0});t.event('pointermove');click();assert.equal(t.actions.at(-1).mode,'place');assert.equal(t.actions.at(-1).type,405);
  t.nextFrame();view.update(circuit(),null);t.nextFrame();t.event('pointerleave');assert.equal(view.diagnostics().preview,null);
  normal=null;t.event('pointermove');assert.match(t.hover.at(-1),/axis-aligned/);normal=new THREE.Vector3(.3,.3,.3);t.event('pointermove');assert.equal(view.diagnostics().preview,null);normal=new THREE.Vector3(1,0,0);
  t.verdict({valid:false,message:'occupied'});view.setTool({mode:'place'});t.event('pointermove');assert.equal(t.hover.at(-1),'occupied');t.verdict({valid:true});
  for(const [settings,message] of [[{type:8191},/absent/],[{type:2},/outside/],[{type:3},/outside/],[{type:405,orientation:23},/orientation indices/]]){view.setTool({mode:'place',...settings});t.event('pointermove');assert.match(t.hover.at(-1),message);}
  view.setTool({mode:'place',type:1});t.event('pointermove');assert(view.diagnostics().preview);view.setTool({mode:'place',type:405});
  const allocate=THREE.BufferGeometry.prototype.setAttribute;try{THREE.BufferGeometry.prototype.setAttribute=function(){throw new Error('preview allocation failed');};t.event('pointermove');assert.match(t.hover.at(-1),/preview allocation failed/);}finally{THREE.BufferGeometry.prototype.setAttribute=allocate;}
  t.event('pointermove',{clientX:-1});assert.equal(view.diagnostics().preview,null);hit=false;const plane=THREE.Ray.prototype.intersectPlane;
  try{THREE.Ray.prototype.intersectPlane=(p,target)=>target.set(2,0,2);t.event('pointermove');assert.equal(view.diagnostics().preview.x,2);THREE.Ray.prototype.intersectPlane=()=>null;view.setTool({mode:'place'});t.event('pointermove');assert.equal(view.diagnostics().preview,null);}finally{THREE.Ray.prototype.intersectPlane=plane;}
  view.setVisible(false);t.event('pointerdown');t.event('pointerup');
 }finally{THREE.Raycaster.prototype.intersectObjects=intersect;view?.dispose();t.close();}
});
test('default native callbacks and connection allocation errors retain a recoverable scene',async()=>{
 const t=await setup({defaults:true});let view;try{
  delete t.manifest.iconSheets;view=await createNativeWorkbench(t.options);view.setTool({mode:'place'});view.setVisible(true);view.update(circuit(),null);t.event('pointermove');t.event('contextmenu',{detail:0});assert.equal(view.diagnostics().preview,null);
  const doc=circuit().addBlock({x:6,y:0,z:0},405).connect('n1','n5');
  const original=THREE.BufferGeometry.prototype.setIndex;let calls=0;
  THREE.BufferGeometry.prototype.setIndex=function(value){if(Array.isArray(value)&&value.length===48&&++calls===2)throw new Error('link allocation failed');return original.call(this,value);};
  try{assert.throws(()=>view.update(doc,null),/link allocation failed/);}finally{THREE.BufferGeometry.prototype.setIndex=original;}
  view.update(circuit().moveBlock('n2',{x:1,y:0,z:0}),null);assert.equal(view.diagnostics().connections,0);assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);view.select('n1');assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);view.update(circuit(),null);assert.equal(view.diagnostics().connections,1);
 }finally{view?.dispose();t.close();}
});
test('native editing stays lit and previews block movement before one release action',async()=>{
 const t=await setup();let view;const intersect=THREE.Raycaster.prototype.intersectObjects;
 THREE.Raycaster.prototype.intersectObjects=function(targets){return [{object:targets.find(v=>v.userData.blockId==='n1')}];};
 try{
  view=await createNativeWorkbench(t.options);const doc=circuit(),before=doc.snapshot();view.update(doc,null);view.setVisible(true);view.select('n1');
  assert.equal(view.diagnostics().buildMode,true);assert.deepEqual(view.diagnostics().selectionRelations,[{blockId:'n2',role:'controlled'},{blockId:'n1',role:'selected'}]);
  assert(materialCalls.filter(c=>c[0]==='allLight').every(c=>c[2]===3));
  t.event('pointerdown');t.event('pointermove',{clientX:470});assert.equal(t.actions.length,0);assert(view.diagnostics().movePreview);assert.deepEqual(doc.snapshot(),before);
  t.event('pointerup',{clientX:470});assert.equal(t.actions.length,1);assert.equal(t.actions[0].mode,'move');assert.equal(t.actions[0].blockId,'n1');assert.equal(t.actions[0].position.y,0);assert.equal(view.diagnostics().movePreview,null);
  t.event('pointerup',{clientX:470});assert.equal(t.actions.length,1);
  t.event('pointerdown',{shiftKey:true});t.event('pointermove',{clientY:220,shiftKey:true});assert.equal(view.diagnostics().movePreview.position.x,0);assert.equal(view.diagnostics().movePreview.position.z,0);
  t.event('pointerup',{clientY:220,shiftKey:true});assert(t.actions.at(-1).position.y>0);
  for(const cancel of ['pointercancel','wheel','blur','Escape','document','hide','lostpointercapture']){
   view.setVisible(true);t.event('pointerdown');t.event('pointermove',{clientX:500});const count=t.actions.length;
   if(cancel==='blur')window.dispatchEvent(new Event('blur'));else if(cancel==='Escape')t.event('keydown',{key:'Escape'});else if(cancel==='document')view.update(circuit(),null);else if(cancel==='hide')view.setVisible(false);else t.event(cancel);
   await new Promise(r=>setTimeout(r,2));t.event('pointerup',{clientX:500});assert.equal(t.actions.length,count,cancel);assert.equal(view.diagnostics().movePreview,null,cancel);
  }
 }finally{THREE.Raycaster.prototype.intersectObjects=intersect;view?.dispose();t.close();}
});
test('native drag rejects occupied cells, follows simulation refresh and restores Display previews',async()=>{
 const t=await setup();let view;const intersect=THREE.Raycaster.prototype.intersectObjects,plane=THREE.Ray.prototype.intersectPlane;let point=new THREE.Vector3();
 THREE.Raycaster.prototype.intersectObjects=function(targets){return [{object:targets.find(v=>v.userData.blockId==='n1')}];};
 THREE.Ray.prototype.intersectPlane=function(p,target){return target.copy(point);};
 try{
  view=await createNativeWorkbench(t.options);const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},479).addBlock({x:3,y:0,z:0},405);view.update(doc,null);view.setVisible(true);
  document.body.dataset.vision='deuteranopia';
  t.event('pointerdown');point.set(3,0,0);t.event('pointermove',{clientX:460});assert.equal(view.diagnostics().movePreview.valid,false);assert.equal(gpu.renderer.domElement.style.cursor,'not-allowed');
  t.event('pointerup',{clientX:460});assert.equal(t.actions.length,0);assert.equal(view.diagnostics().preview,null);
  point.set(0,0,0);t.event('pointerdown');t.event('pointerup',{pointerId:2});point.set(-2,0,0);t.event('pointermove',{clientX:450});
  view.update(doc,{states:[{blockId:'n1',active:true,text:'still editing'}]});assert.deepEqual(view.diagnostics().movePreview.position,{x:-2,y:0,z:0});assert.equal(t.actions.length,0);
  t.event('pointerup',{clientX:450});assert.deepEqual(t.actions.at(-1).position,{x:-2,y:0,z:0});
  point.set(0,0,0);t.event('pointerdown');point.set(32768,0,0);t.event('pointermove',{clientX:480});assert.equal(view.diagnostics().movePreview.valid,false);t.event('pointerup',{clientX:480});assert.equal(t.actions.length,1);
  point.set(0,0,0);t.event('pointerdown');point.set(-32769,0,0);t.event('pointermove',{clientX:480});assert.equal(view.diagnostics().movePreview.valid,false);t.event('pointerup',{clientX:480});assert.equal(t.actions.length,1);
  point.set(0,0,0);t.event('pointerdown');point.set(2,0,0);t.event('pointermove',{clientX:460});view.setTool({mode:'place',layer:-1});assert.equal(view.diagnostics().movePreview,null);assert.equal(view.diagnostics().workLayer,-1);
  view.setTool();t.event('pointerdown');t.event('pointerdown',{pointerId:2});t.event('pointerup');assert.equal(view.diagnostics().movePreview,null);
  t.event('keydown',{key:'a'});t.event('pointerdown');point.set(5,0,0);t.event('pointermove',{clientX:500});view.dispose();assert.equal(t.actions.length,1);
 }finally{THREE.Raycaster.prototype.intersectObjects=intersect;THREE.Ray.prototype.intersectPlane=plane;view?.dispose();t.close();}
});
test('native editing grid follows camera and layer rather than document bounds',async()=>{
 const t=await setup();let view;try{
  view=await createNativeWorkbench(t.options);view.update(circuit(),null);view.setVisible(true);view.setTool({layer:-2});
  assert.equal(view.diagnostics().grid.y,-2.5);assert.equal(view.diagnostics().grid.size,128);
  view.zoom(40);assert(view.diagnostics().grid.size>128);assert.equal(view.diagnostics().grid.spacing,view.diagnostics().grid.size/128);
  view.zoom(.01);assert.equal(view.diagnostics().grid.size,128);
  const remote={x:-1024,y:0,z:2048};view.update(circuit().moveBlock('n1',remote),null);view.focus('n1');
  assert.equal(view.diagnostics().grid.x,remote.x);assert.equal(view.diagnostics().grid.z,remote.z);
  view.setTool({mode:'place',layer:-20});assert.equal(view.diagnostics().grid.y,-20.5);view.setTool();assert.equal(view.diagnostics().grid.y,-.5);
 }finally{view?.dispose();t.close();}
});

test('native selection highlights output targets without filtering any cables',async()=>{
 const t=await setup();let view;try{
  view=await createNativeWorkbench(t.options);const types=[405,662,1,479];let doc=LogicDocument.create();for(const [i,type]of types.entries())doc=doc.addBlock({x:i*3,y:0,z:0},type);for(let i=1;i<types.length;i++)doc=doc.connect('n'+i,'n'+(i+1));doc=doc.connect('n2','n1');view.update(doc,null);const edges=doc.getEdges(),drawn=edges.filter(e=>e.targetId!=='n4').map(e=>e.id);
  for(let i=1;i<=types.length;i++){view.select('n'+i);assert.deepEqual(view.diagnostics().visibleConnectionIds,drawn);const controlled=view.diagnostics().selectionRelations.filter(r=>r.role==='controlled').map(r=>r.blockId);assert.deepEqual(controlled,edges.filter(e=>e.controllerId==='n'+i).map(e=>e.targetId));}
  view.select('n2',['n2','n3']);assert.deepEqual(view.diagnostics().visibleConnectionIds,drawn);view.connections(false);assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);view.connections(true);assert.deepEqual(view.diagnostics().visibleConnectionIds,drawn);
  view.update(doc.moveBlock('n3',{x:7,y:0,z:0}),null);assert.deepEqual(view.diagnostics().visibleConnectionIds,drawn);view.select(null);assert.deepEqual(view.diagnostics().visibleConnectionIds,drawn);
 }finally{view?.dispose();t.close();}
});

test('native drawing rules stay unchanged while selection marks hidden output destinations',async()=>{
 const t=await setup();let view;try{
  view=await createNativeWorkbench(t.options);let doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},479).connect('n1','n2').connect('n1','n1');const data=doc.snapshot();data.connections.push({id:'external-target',target:{x:20,y:0,z:0},controllers:[{id:'external-out',position:{x:0,y:0,z:0}}]},{id:'external-source',target:{x:0,y:0,z:0},controllers:[{id:'external-in',position:{x:30,y:0,z:0}}]});doc=new LogicDocument(data);view.update(doc,null);assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);view.select('n1');assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);assert.equal(view.diagnostics().selectionRelations.find(r=>r.blockId==='n2').role,'controlled');assert.equal(view.diagnostics().connections,0);view.select('n2');assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);view.select(null);assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);
 }finally{view?.dispose();t.close();}
});

test('seeking partial frames restores authoring state without rebuilding static links',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);
  const doc=circuit(),frame={states:[{blockId:'n1',active:true}]};
  view.update(doc,null);view.update(doc,frame);view.update(doc,frame);
  assert.equal(view.diagnostics().geometryBuilds,3);
  view.update(doc,{states:[]});view.update(doc,null);
  assert.equal(view.diagnostics().geometryBuilds,3);
  assert.equal(view.diagnostics().connectionBuilds,1);
  view.update(doc.removeBlock('n2'),frame);
  assert.equal(view.diagnostics().connections,0);
  view.update(doc,null);
  assert.equal(view.diagnostics().connections,1);
  assert.equal(view.diagnostics().nativeBlocks,2);
 }finally{view?.dispose();t.close();}
});

test('static scenes stop submitting frames and resume for selection, animation and displays',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405);
  const tick=()=>{for(let i=0;i<10;i++)t.nextFrame();return view.diagnostics().rendered;};
  view.update(doc,null);view.setVisible(true);
  const idle=tick();assert.equal(tick(),idle);
  view.select('n1');assert(tick()>idle);
  for(const type of [1,479]){
   view.update(doc.updateBlock('n1',{type}),null);
   const start=tick();assert.equal(tick()-start,10);
  }
  view.update(doc,null);const reset=tick();assert.equal(tick(),reset);
 }finally{view?.dispose();t.close();}
});
test('orthographic framing, sections and rail guides preserve topology and filter picks',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);
  const doc=circuit().addBlock({x:1,y:1,z:0},662).addBlock({x:0,y:2,z:0},479);
  const before=doc.snapshot();view.update(doc,null);view.setVisible(true);view.select('n1');
  for(const face of ['+x','-x','+y','-y','+z','-z']){
   view.orient(face);view.focus(['n1','n2','unknown']);t.nextFrame();
   const cam=gpu.renderer.camera;assert(cam.isOrthographicCamera);
   assert(Math.abs(cam.getWorldDirection(new THREE.Vector3())[face[1]]+(face[0]==='+'?1:-1))<.00001);
   assert(Math.abs(view.screenPoint('n1').x+view.screenPoint('n2').x-800)<.01);
   view.zoom(.5);assert.equal(cam.zoom,2);
  }
  view.section({axis:'x',mode:'all',level:0,logic:true,ghost:true,rails:true});t.nextFrame();
  assert.equal(view.diagnostics().shown,1);assert.equal(view.diagnostics().ghosts,3);
  assert(view.screenPoint('n1'));assert.equal(view.screenPoint('n2'),null);
  assert.equal(view.diagnostics().arrows,0);assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);
  view.section({axis:'x',mode:'slice',level:3,logic:true,ghost:false});t.nextFrame();
  assert.equal(view.diagnostics().shown,0);assert.equal(view.diagnostics().ghosts,0);
  view.section({axis:'x',mode:'slice',level:0,ghost:true,rails:true});t.nextFrame();
  assert.equal(view.diagnostics().shown,2);assert.equal(view.diagnostics().ghosts,2);assert.equal(view.screenPoint('n2'),null);
  assert.deepEqual(view.diagnostics().visibleConnectionIds,[]);
  view.section({axis:'y',mode:'below',level:1,ghost:false,rails:true});t.nextFrame();
  assert.equal(view.diagnostics().arrows,1);assert.equal(view.diagnostics().shown,3);
  view.section({axis:'y',mode:'above',level:2,ghost:true,rails:false});t.nextFrame();
  assert.equal(view.diagnostics().shown,1);assert.equal(view.diagnostics().arrows,0);
  view.section({axis:'z',mode:'slice',level:5,ghost:false,rails:false});view.focus();t.nextFrame();
  t.event('pointerdown');t.event('pointerup');assert.deepEqual(t.selections.at(-1),[null]);
  view.section({axis:'z',mode:'all',level:0,ghost:false,rails:true});view.orient('iso');t.nextFrame();
  assert(gpu.renderer.camera.isPerspectiveCamera);assert.equal(view.diagnostics().visibleConnectionIds.length,1);
  assert.deepEqual(doc.snapshot(),before);assert.deepEqual(t.errors,[]);
 }finally{view?.dispose();t.close();}
});
test('native group drag previews all members and only commits a free destination',async()=>{
 const t=await setup();let view;const intersect=THREE.Raycaster.prototype.intersectObjects,plane=THREE.Ray.prototype.intersectPlane;
 const point=new THREE.Vector3();
 THREE.Raycaster.prototype.intersectObjects=targets=>[{object:targets.find(v=>v.userData.blockId==='n1')}];
 THREE.Ray.prototype.intersectPlane=(p,target)=>target.copy(point);
 try{
  view=await createNativeWorkbench(t.options);const doc=circuit().addBlock({x:5,y:0,z:0},479);
  view.update(doc,null);view.setVisible(true);view.select('n1',['n1','n2']);
  t.event('pointerdown');point.x=2;t.event('pointermove',{clientX:480});
  assert.equal(view.diagnostics().movePreview.valid,false);assert.equal(view.diagnostics().movePreview.count,2);
  t.event('pointerup',{clientX:480});assert.equal(t.actions.length,0);
  point.x=0;t.event('pointerdown');point.x=3;t.event('pointermove',{clientX:490});
  assert.equal(view.diagnostics().movePreview.valid,true);t.event('pointerup',{clientX:490});
  assert.deepEqual(t.actions[0].ids,['n1','n2']);assert.deepEqual(t.actions[0].position,{x:3,y:0,z:0});
  assert.equal(doc.block('n2').position.x,3);
 }finally{THREE.Raycaster.prototype.intersectObjects=intersect;THREE.Ray.prototype.intersectPlane=plane;view?.dispose();t.close();}
});
test('camera round trips perspective, orthographic zoom and target independently of the document',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);view.update(circuit(),null);view.setVisible(true);
  for(const preset of ['iso','-x','+y','+z']){
   view.orient(preset);view.focus('n2');view.zoom(.65);t.nextFrame();
   const state=view.cameraState(),point=view.screenPoint('n1');
   view.orient('-z');view.focus('n1');view.restoreCamera(state);t.nextFrame();
   const after=view.screenPoint('n1');
   assert(Math.hypot(point.x-after.x,point.y-after.y)<.001,preset);
   assert.equal(view.cameraState().zoom,state.zoom);
   assert.deepEqual(view.cameraState().target,[3,0,0]);
  }
  view.orient('iso');const saved=view.cameraState();saved.position=[-10,7,3];view.restoreCamera(saved);
  view.focus('n1');assert(view.cameraState().position[0]<0);
  assert.deepEqual(t.errors,[]);
 }finally{view?.dispose();t.close();}
});

test('identical cubes share buffers and playback reuses both states until an edit or shutdown',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:2,y:0,z:0},405);
  const on={states:[{blockId:'n1',active:true}]};
  view.update(doc,null);view.setVisible(true);
  const geometry=id=>gpu.renderer.scene.children.find(mesh=>mesh.userData.blockId===id).geometry;
  view.select("n1",["n1","n2"]);view.select("n1",["n1","n2"]);
  view.select("n1",["n2","n1"]);assert.deepEqual(view.diagnostics().selectedIds,["n2","n1"]);
  const off=geometry('n2');assert.equal(geometry('n1').uuid,off.uuid);
  view.update(doc,on);
  const active=geometry('n1');assert.notEqual(active,off);
  let disposed=0;
  for(const g of [active,off])g.addEventListener('dispose',()=>disposed++);
  for(let i=0;i<20;i++){
   view.update(doc,null);assert.equal(geometry('n1'),off);
   view.update(doc,on);assert.equal(geometry('n1'),active);assert.equal(geometry('n2'),off);
  }
  assert.equal(view.diagnostics().geometryBuilds,2);assert.equal(disposed,0);
  view.update(doc.removeBlock('n1'),null);assert.equal(disposed,1);assert.equal(geometry('n2'),off);
  view.dispose();assert.equal(disposed,2);
 }finally{view?.dispose();t.close();}
});

test('native selection follows the screen palette without rebuilding geometry or filtering links',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);view.update(circuit(),null);view.select('n1');
  const before=view.diagnostics();
  document.body.dataset.vision='tritanopia';view.select('n1');
  const changed=view.diagnostics();
  assert.equal(changed.selectionColours.selected,'#ffb3cf');assert.equal(changed.selectionColours.controlled,'#67f0de');
  assert.deepEqual(changed.visibleConnectionIds,before.visibleConnectionIds);
  assert.equal(changed.geometryBuilds,before.geometryBuilds);
  document.body.dataset.vision='standard';view.select('n1');
  assert.equal(view.diagnostics().selectionColours.selected,'#e69933');
 }finally{view?.dispose();t.close();}
});

test('native Display proof frames all six faces without changing the editable camera or live panels',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);
  const doc=LogicDocument.create().addBlock({x:1,y:0,z:0},479).setInitialText('n1','stored');
  view.update(doc,null);const camera=view.cameraState();
  for(let orientation=0;orientation<6;orientation++){
   assert.match(view.displayProof('trial',orientation),/^data:image\/png/);
   assert.deepEqual(view.cameraState(),camera);assert.deepEqual(gpu.renderer.size,[800,600]);
  }
  assert.equal(view.diagnostics().displayTexts[0].text,'stored');
  assert.throws(()=>view.displayProof('x'.repeat(20000),1),/exceeds/);
  assert.equal(view.diagnostics().panelBuilds,1);
 }finally{view?.dispose();t.close();}
});

test('keyboard construction previews before placing, validates again, rotates and resets on blur',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);
  const key=(key,extra={})=>t.event('keydown',{key,...extra});
  assert(!key('ArrowRight').defaultPrevented);
  view.setVisible(true);view.setTool({mode:'place',layer:2});assert(!key('Enter').defaultPrevented);
  view.update(circuit(),null);
  for(const flag of ['ctrlKey','shiftKey','altKey','metaKey','isComposing'])assert(!key('ArrowUp',{[flag]:true}).defaultPrevented);
  assert(!key('x').defaultPrevented);
  assert(key('Enter').defaultPrevented);assert.equal(t.actions.length,0);
  assert.deepEqual(view.diagnostics().preview,{x:0,y:2,z:0});
  key('ArrowRight');key('ArrowUp');key('PageUp');t.event('pointerleave');assert.deepEqual(view.diagnostics().preview,{x:1,y:3,z:-1});
  view.setTool({mode:'place',layer:2,orientation:1});assert.deepEqual(view.diagnostics().preview,{x:1,y:3,z:-1});
  key('Enter',{repeat:true});assert.equal(t.actions.length,0);
  t.verdict({valid:false,message:'occupied'});key('Enter');assert.equal(t.actions.length,0);assert.equal(view.diagnostics().preview,null);
  t.verdict({valid:true});key('ArrowLeft');key('ArrowDown');key('PageDown');key('Enter');
  assert.deepEqual(t.actions,[{mode:'place',position:{x:0,y:2,z:0},type:405,orientation:1}]);
  view.select('n2');key('ArrowRight');assert.deepEqual(view.diagnostics().preview,{x:4,y:0,z:0});
  t.event('blur');assert.equal(view.diagnostics().preview,null);t.event('blur');
  key('PageDown');key('Escape');assert.equal(view.diagnostics().preview,null);
  key('ArrowLeft');view.setTool({mode:'select'});assert(!key('Enter').defaultPrevented);
  view.setTool({mode:'place'});t.event('pointerdown');assert(!key('ArrowDown').defaultPrevented);t.event('pointercancel');
  key('ArrowRight');t.event('pointermove');assert.match(t.hover.at(-1),/click to commit/);
  key('Enter');view.setVisible(false);assert(!key('ArrowRight').defaultPrevented);
 }finally{view?.dispose();t.close();}
});

test('cube turns keep the orbit distance and scale while hiding the floor below the circuit',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);view.update(circuit(),null);view.setVisible(true);
  view.focus('n2');view.zoom(1.7);t.nextFrame();
  const radius=()=>{const {position,target}=view.cameraState();return Math.hypot(...position.map((x,i)=>x-target[i]));};
  const before=radius();
  for(const face of ['+x','-x','+y','-y','+z','-z']){
   view.orient(face);t.nextFrame();
   assert(Math.abs(radius()-before)<1e-6,face);
   assert.deepEqual(view.cameraState().target,[3,0,0]);
   assert.equal(view.diagnostics().grid.visible,face!=='-y');
   assert(Math.abs(gpu.renderer.camera.getWorldDirection(new THREE.Vector3())[face[1]]+(face[0]==='+'?1:-1))<.00001);
  }
  view.zoom(.5);const old=view.cameraState();
  view.orient('+x');assert.equal(view.cameraState().zoom,old.zoom);assert.equal(view.cameraState().span,old.span);
  view.orient('iso');t.nextFrame();assert(!view.cameraState().orthographic);assert(view.diagnostics().grid.visible);
 }finally{view?.dispose();t.close();}
});

test('Fit recovers a usable perspective when the eye coincides with the orbit target',async()=>{
 const t=await setup();let view;
 try{
  view=await createNativeWorkbench(t.options);view.update(circuit(),null);view.setVisible(true);t.nextFrame();
  const before=view.cameraState();
  gpu.renderer.camera.position.fromArray(before.target);
  view.focus('n2');t.nextFrame();
  const state=view.cameraState(),offset=new THREE.Vector3().fromArray(state.position).sub(new THREE.Vector3().fromArray(state.target));
  assert.deepEqual(state.target,[3,0,0]);assert(offset.length()>=2.99);
  assert(offset.normalize().distanceTo(new THREE.Vector3(.55,.38,1).normalize())<1e-6);
  const point=view.screenPoint('n2');assert(Math.abs(point.x-400)<.01);assert(Math.abs(point.y-300)<.01);
 }finally{view?.dispose();t.close();}
});
