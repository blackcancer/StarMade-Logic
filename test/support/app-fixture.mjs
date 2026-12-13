/** @fileoverview Workbench DOM with controlled browser boundaries and real application modules. */
import {evaluate} from '../../web/scenarios.js';
import {workbenchDOM,settle} from './dom.mjs';
import {SimulationCycleAnalysis} from '../../src/simulation/SimulationCycleAnalysis.js';
import {SimulationSession} from '../../src/simulation/SimulationSession.js';
import {exportSchematicSvg,LogicDocument,writeProject} from '../../src/index.js';
let sequence=0;
export async function appFixture({offline=true,decoder=null,status={decoder:true,native3D:true}}={}){
 const env=await workbenchDOM(),saved=new Map(),downloads=[],errors=[],workers=[],timers=new Set();let nativeOptions,confirmValue=true;
 const replace=(name,value)=>{saved.set(name,globalThis[name]);globalThis[name]=value;};
 replace('PointerEvent',class extends env.dom.window.MouseEvent{constructor(type,options){super(type,options);Object.defineProperty(this,'pointerId',{value:1});}});
 replace('innerWidth',1600);replace('innerHeight',1000);replace('confirm',()=>confirmValue);replace('STARMADE_LOGIC_HOST',{offline});replace('SML_BROWSER_DECODER',decoder);
 const timeout=globalThis.setTimeout;replace('setTimeout',(fn,delay,...args)=>{const id=timeout(fn,delay===150?0:delay,...args);timers.add(id);if(delay>=1000)id.unref?.();return id;});
 const observers=new Map();
 replace('ResizeObserver',class{constructor(fn){this.fn=fn;}observe(node){observers.set(node,this.fn);this.fn();}disconnect(){}});
 replace('DOMPoint',class{constructor(x=0,y=0){this.x=x;this.y=y;}matrixTransform(){return this;}});
 const proto=env.dom.window.HTMLElement.prototype;proto.scrollTo=function(x,y){this.scrollLeft=x;this.scrollTop=y;};proto.scrollIntoView=function(){};proto.setPointerCapture=function(id){this.pointer=id;};proto.hasPointerCapture=function(id){return this.pointer===id;};proto.releasePointerCapture=function(){this.pointer=null;};
 const svg=env.dom.window.SVGElement.prototype;svg.getScreenCTM=()=>({inverse:()=>({})});Object.defineProperty(svg,'viewBox',{get(){const [x,y,width,height]=(this.getAttribute('viewBox')??'0 0 100 100').split(' ').map(Number);return {baseVal:{x,y,width,height}};}});
 env.dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};env.dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const oldURL=URL.createObjectURL;URL.createObjectURL=blob=>{downloads.push(blob);return oldURL(blob);};
 const consoleError=console.error;console.error=(...args)=>errors.push(args);
 const engine={cameraState:()=>null,restoreCamera:()=>{}};for(const key of ['update','select','setVisible','connections','setTool','section','orient','focus','zoom','dispose'])engine[key]=()=>{};engine.capture=()=> 'data:image/png;base64,aGVsbG8=';engine.catalogue=()=>[];engine.diagnostics=()=>({ready:true});engine.screenPoint=()=>null;
 replace('SML_NATIVE3D_FACTORY',async options=>{nativeOptions=options;options.onInfo('ready');return engine;});replace('SML_LOAD_LAYER_ASSETS',async()=>({entries:[],sheets:[]}));
 replace('SML_NATIVE_ASSETS_FROM_FILES',async()=>({manifest:{ready:true,config:'config'},dispose(){}}));
 replace('fetch',async url=>{
  if(String(url).startsWith('data:'))return {blob:async()=>new Blob(['PNG'])};
  if(url==='/api/native/status')return {ok:true,json:async()=>({ready:true,config:'config'})};
  if(url==='/api/status')return {ok:true,json:async()=>status};
  throw new Error('Unexpected fetch '+url);
 });
 replace('Worker',class{
  constructor(url){this.url=url;this.handlers={};this.session=new SimulationSession();workers.push(this);}
  addEventListener(type,fn){this.handlers[type]=fn;}
  terminate(){this.terminated=true;}
  postMessage(data){this.last=data;queueMicrotask(()=>{if(this.terminated||this.hold)return;let payload;try{if(data.op==='scenario')payload={result:evaluate(new LogicDocument(data.project),data.task)};else if(data.op==='analyze'){if(data.project)this.analysis=new SimulationCycleAnalysis(new LogicDocument(data.project),{railPreview:true,stimuli:data.stimuli});const frames=data.project?[this.analysis.snapshot()]:[];const analysis=this.analysis.advance(s=>frames.push(s));payload={epoch:data.epoch,analysis,frames};}else payload=this.url.includes('schematic')?{svg:exportSchematicSvg(new LogicDocument(data.project),this.routing??={})}:{...this.session.handle(data),epoch:data.epoch,requestId:data.requestId};}catch(error){payload={error:{code:error.code,message:error.message},epoch:data.epoch,requestId:data.requestId};}this.onmessage?.({data:payload});this.handlers.message?.({data:payload});});}
 });
 await import(`../../web/app.js?dom-case=${++sequence}`);for(let i=0;i<4;i++)await settle();
 const event=(target,name,options={})=>{const node=typeof target==='string'?env.$(target):target;const value=new env.dom.window.Event(name,{bubbles:true,cancelable:true});for(const [key,data] of Object.entries(options))Object.defineProperty(value,key,{value:data});node.dispatchEvent(value);return value;};
 const click=id=>event(id,'click');const flush=async()=>{await new Promise(r=>timeout(r,2));for(let i=0;i<5;i++)await settle();};
 return {...env,resize:node=>observers.get(node)(),errors,downloads,workers,engine,get native(){return nativeOptions;},event,click,flush,confirm:value=>{confirmValue=value;},key:(key,options={},target=env.dom.window.document.body)=>event(target,'keydown',{key,...options}),view:async name=>{env.dom.window.document.querySelector(`[data-view="${name}"]`).click();await flush();},async open(doc){Object.defineProperty(env.$('project-file'),'files',{configurable:true,value:[{size:1,text:async()=>writeProject(doc)}]});event('project-file','change');await flush();},async project(){click('save-project');await flush();return JSON.parse(await downloads.at(-1).text());},close(){for(const timer of timers)clearTimeout(timer);for(const worker of workers)worker.terminate();console.error=consoleError;URL.createObjectURL=oldURL;env.close();for(const [key,value] of saved)if(value===undefined)delete globalThis[key];else globalThis[key]=value;}};
}
