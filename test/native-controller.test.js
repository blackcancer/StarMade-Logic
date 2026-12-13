/** @fileoverview Native view lifecycle, asynchronous resource races and recoverable renderer failures. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createNativeViewController} from '../web/native-controller.js';
import {workbenchDOM,settle} from './support/dom.mjs';
async function setup({defaults=false,offline=false,bundle=true}={}){
 const env=await workbenchDOM(),saved=new Map(),calls=[],catalogues=[];
 for(const key of ['fetch','STARMADE_LOGIC_HOST','SML_NATIVE3D_FACTORY','SML_LOAD_LAYER_ASSETS','SML_NATIVE_ASSETS_FROM_FILES','SML_NATIVE_VIEW_DIAGNOSTICS','SML_NATIVE_BLOCK_SCREEN_POINT'])saved.set(key,globalThis[key]);
 const manifest={ready:true,config:'config'},engine={};let updateFailure=false,assetFailure=false;
 for(const name of ['update','select','setVisible','connections','setTool','section','orient','focus','zoom','dispose'])engine[name]=(...args)=>{calls.push([name,...args]);if(name==='update'&&updateFailure)throw new Error('update failed');};
 engine.capture=()=> 'data:image/png;base64,test';engine.catalogue=()=>['entry'];engine.diagnostics=()=>({ready:true});engine.screenPoint=id=>({id,x:1,y:2});
 const factory=async options=>{options.onInfo('renderer ready');options.onCatalogue({entries:['renderer']});engine.options=options;return engine;};
 globalThis.STARMADE_LOGIC_HOST={offline};globalThis.fetch=async()=>({ok:true,json:async()=>manifest});
 globalThis.SML_NATIVE3D_FACTORY=bundle?factory:undefined;
 globalThis.SML_LOAD_LAYER_ASSETS=async()=>{if(assetFailure)throw new Error('atlas failed');return {entries:['layer']};};
 globalThis.SML_NATIVE_ASSETS_FROM_FILES=async()=>({manifest,dispose:()=>calls.push(['release'])});
 const options={getDocument:()=>({identity:'document'}),getSnapshot:()=>null,getSelection:()=> 'n1',onSelect:()=>{}};
 if(!defaults)Object.assign(options,{getSelectionIds:()=>['n1','n2'],onAction:()=>{},onHover:()=>{},onCatalogue:c=>catalogues.push(c)});
 const control=createNativeViewController(options);
 return {...env,control,calls,catalogues,manifest,engine,factory,assetFailure:value=>{assetFailure=value;},updateFailure:value=>{updateFailure=value;},async flush(){for(let i=0;i<5;i++)await settle();},files(files){Object.defineProperty(env.$('native-files'),'files',{configurable:true,value:files});env.$('native-files').dispatchEvent(new Event('change'));},close(){env.close();for(const [key,value] of saved)if(value===undefined)delete globalThis[key];else globalThis[key]=value;}};
}
test('native controller stays lazy, synchronizes state and delegates all camera commands',async()=>{
 const t=await setup();try{
  t.control.sync();t.control.show(false);assert.equal(t.control.getCatalogue(),null);assert.deepEqual(SML_NATIVE_VIEW_DIAGNOSTICS(),{ready:false});assert.equal(SML_NATIVE_BLOCK_SCREEN_POINT('n1'),null);assert.throws(()=>t.control.capture(),/No valid/);
  t.control.select('n1');t.control.fit();t.control.zoom(2);t.control.setTool({mode:'place'});t.$('native-focus').click();t.$('native-links').dispatchEvent(new Event('change'));
  let clicks=0;t.$('native-files').click=()=>clicks++;t.$('native-choose').click();assert.equal(clicks,1);t.files([]);await t.flush();assert.equal(t.calls.length,0);
  t.control.show(true);await t.flush();assert.equal(t.$('native-message').classList.contains('hidden'),true);assert.equal(t.control.capture(),'data:image/png;base64,test');assert.deepEqual(t.control.getCatalogue(),['entry']);assert.deepEqual(SML_NATIVE_VIEW_DIAGNOSTICS(),{ready:true});assert.equal(SML_NATIVE_BLOCK_SCREEN_POINT('n2').id,'n2');
  t.control.show(true);t.control.show(false);t.control.select('n2',['n2']);t.control.fit('n2');t.control.zoom(.8);t.control.setTool({layer:2});t.$('native-focus').click();t.$('native-links').checked=true;t.$('native-links').dispatchEvent(new Event('change'));
  assert(t.calls.some(c=>c[0]==='select'&&c[2]?.length===2));assert(t.calls.some(c=>c[0]==='zoom'&&c[1]===.8));assert(t.calls.some(c=>c[0]==='connections'&&c[1]===true));
  t.updateFailure(true);t.control.sync();assert.match(t.$('native-message').textContent,/update failed/);assert.throws(()=>t.control.capture(),/No valid/);t.control.show(true);
  t.updateFailure(false);t.control.sync();assert.equal(t.$('native-message').classList.contains('hidden'),true);
  t.engine.options.onError(new Error('GPU lost'));assert.match(t.$('native-message').textContent,/GPU lost/);t.control.sync();
  t.$('native-retry').click();await t.flush();assert(t.calls.some(c=>c[0]==='dispose'));
  t.files([{}]);t.$('native-retry').click();t.files([{}]);await t.flush();t.files([{}]);await t.flush();assert(t.calls.some(c=>c[0]==='release'));
 }finally{t.close();}
});
test('offline instructions and failed asset/status loads have explicit recoverable errors',async()=>{
 const t=await setup({offline:true,defaults:true});try{
  await t.control.loadAssets();t.control.show(true);await t.flush();assert.match(t.$('native-message').textContent,/Choose game folder/);t.control.show(true);
  t.files([{}]);await t.flush();assert.equal(t.control.capture(),'data:image/png;base64,test');t.engine.options.onAction({});t.engine.options.onHover('');assert(t.calls.some(c=>c[0]==='select'&&c[2].length===0));
  globalThis.STARMADE_LOGIC_HOST={};
  for(const status of [{ok:false,ready:true,message:'denied'},{ok:true,ready:false}]){
   globalThis.fetch=async()=>({ok:status.ok,json:async()=>status});await assert.rejects(()=>t.control.loadAssets(),/denied|unavailable/);

  }
  globalThis.fetch=async()=>({ok:true,json:async()=>t.manifest});t.assetFailure(true);await assert.rejects(()=>t.control.loadAssets({...t.manifest,config:'new'}),/atlas failed/);t.assetFailure(false);await t.control.loadAssets({...t.manifest,config:'new'});
 }finally{t.close();}
});
test('bundle script success/failure and missing factory never leave a half-ready viewport',async()=>{
 for(const outcome of ['success','failure','missing']){
  const t=await setup({bundle:false});try{
   t.control.show(true);t.control.show(true);await t.flush();const script=document.querySelector('script[src="/web/native/bundle.js"]');assert(script);
   const extra=t.control.loadAssets();await t.flush();
   if(outcome==='success')globalThis.SML_NATIVE3D_FACTORY=t.factory;
   script.dispatchEvent(new Event(outcome==='failure'?'error':'load'));
   if(outcome==='failure')await assert.rejects(()=>extra,/bundle could not/);else {
    await extra;
    if(outcome==='missing'){await t.flush();const again=document.querySelector('script[src="/web/native/bundle.js"]');again?.dispatchEvent(new Event('load'));}
   }
   await t.flush();if(outcome==='success')assert.equal(t.control.capture(),'data:image/png;base64,test');else assert.throws(()=>t.control.capture(),/No valid/);
  }finally{t.close();}
 }
});
test('stale asset responses cannot overwrite a newer catalogue',async()=>{
 const t=await setup();try{
  let resolveFirst;globalThis.fetch=()=>new Promise(resolve=>{resolveFirst=resolve;});
  const pending=t.control.loadAssets();await t.control.loadAssets({ready:true,config:'second'});resolveFirst({ok:true,json:async()=>({ready:true,config:'first'})});await pending;
  assert.equal(t.catalogues.length,1);
  let release;globalThis.SML_LOAD_LAYER_ASSETS=()=>new Promise(resolve=>{release=resolve;});
  const first=t.control.loadAssets({ready:true,config:'slow'});await settle();const second=t.control.loadAssets({ready:true,config:'slow'});await settle();release({entries:['latest']});await Promise.all([first,second]);assert.equal(t.catalogues.length,2);assert.deepEqual(t.catalogues.at(-1).entries,['latest']);
 }finally{t.close();}
});

test('native initialization reports HTTP and missing-installation failures',async()=>{
 for(const status of [{ok:false,ready:true,message:'denied'},{ok:true,ready:false}]){
  const t=await setup();try{globalThis.fetch=async()=>({ok:status.ok,json:async()=>status});t.control.show(true);await t.flush();assert.match(t.$('native-message').textContent,/denied|Select a StarMade/);}finally{t.close();}
 }
});
test('retry reuses a selected local installation after the engine is disposed',async()=>{
 const t=await setup({offline:true});try{t.files([{}]);await t.flush();t.$('native-retry').click();await t.flush();assert.equal(t.control.capture(),'data:image/png;base64,test');}finally{t.close();}
});
test('3D navigation uses the full selection and sends explicit section settings',async()=>{
 const t=await setup();try{
  t.$('native-face').dispatchEvent(new Event('change'));t.$('native-section').dispatchEvent(new Event('change'));
  t.control.show(true);await t.flush();
  t.$('native-focus').click();assert.deepEqual(t.calls.at(-1),['focus',['n1','n2']]);
  t.$('native-face').value='+y';t.$('native-face').dispatchEvent(new Event('change'));
  assert.deepEqual(t.calls.at(-1),['orient','+y']);
  t.$('native-cube').firstElementChild.click();assert.deepEqual(t.calls.at(-1),['orient','+z']);
  t.$('section-logic').checked=true;
  t.$('section-mode').value='slice';t.$('section-level').value='-2';t.$('section-ghost').checked=true;
  t.$('section-level').dispatchEvent(new Event('change',{bubbles:true}));
  assert.deepEqual(t.calls.at(-1),['section',{axis:'y',mode:'slice',level:-2,ghost:true,rails:false,logic:true}]);
 }finally{t.close();}
});
test('deferred native location restores section and links before camera, even after asset loading',async()=>{
 const t=await setup();try{
  const initial=t.control.location();
  const saved={...initial,face:'-x',camera:{zoom:2},mode:'above',axis:'z',level:-3,logic:true,ghost:true,rails:true,links:false,expanded:true};
  t.control.restore(saved);assert.deepEqual(t.control.location(),saved);
  t.engine.cameraState=()=>saved.camera;t.engine.restoreCamera=value=>t.calls.push(['restoreCamera',value]);
  t.control.show(true);await t.flush();
  assert.deepEqual(t.control.location(),saved);assert.equal(t.$('native-face').value,'-x');assert(!t.$('native-links').checked);
  assert.deepEqual(t.calls.at(-1),['restoreCamera',saved.camera]);
  t.control.restore(initial);assert.equal(t.$('section-mode').value,'all');
  t.control.show(false);t.control.restore(saved);t.control.show(true);
  assert.deepEqual(t.calls.at(-1),['restoreCamera',saved.camera]);
 }finally{t.close();}
});

test('native Display preview shares in-flight loads and retries selected local resources',async()=>{
 const t=await setup({offline:true});
 try{
  t.control.show(true);
  await assert.rejects(t.control.displayProof('trial',0),/StarMade folder/);
  globalThis.SML_NATIVE3D_FACTORY=async()=>{throw Error('GPU busy');};
  t.files([{}]);await t.flush();
  assert.match(t.$('native-message').textContent,/GPU busy/);
  globalThis.SML_NATIVE3D_FACTORY=t.factory;
  t.engine.displayProof=(text,orientation)=>[text,orientation];
  assert.deepEqual(await t.control.displayProof('trial',4),['trial',4]);
 }finally{t.close();}
});

test('late native failure keeps the original workspace language when the global document changes',async()=>{
 const t=await setup({offline:true}),owner=globalThis.document;
 try{
  owner.documentElement.lang='fr';
  const notice=t.$('native-info');
  t.control.show(true);t.control.show(false);
  globalThis.document=owner.implementation.createHTMLDocument();
  globalThis.document.documentElement.lang='de';
  await t.flush();
  assert.match(notice.textContent,/Vue native indisponible/);
  assert.equal(globalThis.document.body.textContent,'');
 }finally{globalThis.document=owner;t.close();}
});
