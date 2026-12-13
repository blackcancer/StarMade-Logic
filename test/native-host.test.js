/** @fileoverview Real filesystem/HTTP security tests with small non-rendering asset fixtures. @module native-host-tests */
import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink,rename,truncate} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {NativeAssetHost} from '../src/server/NativeAssetHost.js';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {zipSync,strToU8} from '../vendor/sdk/three/addons/libs/fflate.module.js';
import {createApp} from '../src/server/app.js';
let base,game,host,server,url;
/** @param {string} name Fixture path. @param {string} data Fixture bytes (not a render asset). @returns {Promise<void>} */
async function put(name,data='io-fixture'){const full=path.join(game,name);await mkdir(path.dirname(full),{recursive:true});await writeFile(full,data);}
before(async()=>{
 base=await mkdtemp(path.join(tmpdir(),'sml-native-host-'));game=path.join(base,'StarMade');
 await put('data/config/BlockConfig.xml','<Config/>');await put('data/config/BlockTypes.properties','ACTIVATION_MODULE=405');
 for(const name of ['t000','t001','t002','t003','overlays'])await put('data/textures/block/Default/128/'+name+'.png');
 await put('data/textures/block/Default/128/t001_NRM.tga');
 for(const color of ['blue','red','green','yellow','purple'])await put('data/image-resource/screen-gui-'+color+'.png');
 for(const name of ['Regular','Bold'])await put('data/font/Monda-'+name+'.ttf','Not a font; filesystem test fixture only.');
 await put('data/shader/scanline/scanline.frag.glsl','void main() {}');await put('data/shader/cube/test.vsh','void main() {}');await put('data/shader/cube/test.fsh','void main() {}');
 host=await NativeAssetHost.open(game,loadDecoder);
 server=createApp({root:new URL('../',import.meta.url),loadDecoder,nativeAssets:host});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));url='http://127.0.0.1:'+server.address().port;
});
after(async()=>{server?.closeAllConnections();if(server)await new Promise(resolve=>server.close(resolve));await rm(base,{recursive:true,force:true});});
test('native manifest is detached, path-safe and includes vertex/fragment source suffixes',async()=>{
 const manifest=host.status();assert.equal(manifest.ready,true);assert.equal(manifest.shaderCount,3);assert.equal(manifest.textures[1].normal,'/native/block/t001_NRM.tga');assert.ok(!JSON.stringify(manifest).includes(base));
 manifest.textures.length=0;assert.equal(host.status().textures.length,4);
 const shaders=JSON.parse((await host.asset('/native/shaders.json')).data);assert.equal(shaders['data/shader/cube/test.vsh'],'void main() {}');assert.equal(shaders['data/shader/cube/test.fsh'],'void main() {}');
});
test('only explicit native routes are readable and game files remain unchanged',async()=>{
 for(const route of ['/native/../config/BlockConfig.xml','/native/data/font/Monda-Regular.ttf','/native/private.txt'])assert.equal(await host.asset(route),null);
 const original=await readFile(path.join(game,'data/config/BlockConfig.xml'));
 assert.deepEqual((await host.asset('/native/config/BlockConfig.xml')).data,original);
 assert.deepEqual(await readFile(path.join(game,'data/config/BlockConfig.xml')),original);
});
test('native host supports selection of the data directory without widening scope',async()=>{
 const instance=await NativeAssetHost.open(path.join(game,'data'),loadDecoder);assert.equal(instance.status().configSha256,host.status().configSha256);
});
test('HTTP reports actual native asset availability and serves only allowlisted resources',async()=>{
 assert.equal((await (await fetch(url+'/api/native/status')).json()).ready,true);
 assert.equal((await (await fetch(url+'/api/status')).json()).native3D,true);
 assert.equal((await fetch(url+'/native/screen/blue.png')).headers.get('content-type'),'image/png');
 assert.equal((await fetch(url+'/native/unlisted')).status,404);
 assert.equal((await fetch(url+'/native/shaders.json',{headers:{Origin:'https://example.invalid'}})).status,403);
 const policy=(await fetch(url+'/')).headers.get('content-security-policy');assert.match(policy,/connect-src 'self' blob:/);assert.match(policy,/font-src 'self' blob:/);
});
test('missing game data and external symlinks fail rather than allowing arbitrary file reads',async()=>{
 const empty=path.join(base,'empty');await mkdir(empty);await assert.rejects(()=>NativeAssetHost.open(empty,loadDecoder),/Missing native configuration/);
 const outside=path.join(base,'outside.glsl');await writeFile(outside,'private');const link=path.join(game,'data/shader/escape.glsl');await symlink(outside,link);
 try{await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),/Symbolic links/);}finally{await rm(link);}
});

test('compressed native asset carriers use the actual Decoder ZIP reader',async()=>{
  const file=path.join(game,'data/textures/block/Default/128/t000.png');
  const backup=await readFile(file);await rm(file);
  await writeFile(file+'.zip',Buffer.from('UEsDBBQAAAAIANWkN12u4Vi3DAAAAAoAAAAIAAAAdDAwMC5wbmfLzNdNy6woKS1KBQBQSwECFAMUAAAACADVpDddruFYtwwAAAAKAAAACAAAAAAAAAAAAAAAgAEAAAAAdDAwMC5wbmdQSwUGAAAAAAEAAQA2AAAAMgAAAAAA','base64'));
  try{const zipHost=await NativeAssetHost.open(game,loadDecoder);assert.equal((await zipHost.asset('/native/block/t000.png')).data.toString(),'io-fixture');}
  finally{await rm(file+'.zip');await writeFile(file,backup);}
});

test('inventory sheets are optional, explicit and independent of block-face atlases',async()=>{
  assert.deepEqual(host.status().iconSheets,[]);
  const relative='data/image-resource/build-icons-01-16x16-gui-.png';
  await put(relative,'inventory-sheet-fixture');
  await put('data/image-resource/unrelated-private.png','private-fixture');
  try {
    const iconHost=await NativeAssetHost.open(game,loadDecoder);
    assert.deepEqual(iconHost.status().iconSheets,[{layer:1,url:'/native/icons/build-icons-01-16x16-gui-.png'}]);
    const sheet=await iconHost.asset('/native/icons/build-icons-01-16x16-gui-.png');
    assert.equal(sheet.data.toString(),'inventory-sheet-fixture');
    assert.equal(await iconHost.asset('/native/icons/unrelated-private.png'),null);
    assert.equal(await iconHost.asset('/native/icons/build-icons-02-16x16-gui-.png'),null);
    const detached=iconHost.status();detached.iconSheets[0].layer=31;detached.iconSheets.length=0;
    assert.equal(iconHost.status().iconSheets[0].layer,1);
  } finally {
    await rm(path.join(game,relative));
    await rm(path.join(game,'data/image-resource/unrelated-private.png'));
  }
});

test('required assets, path escapes and size budgets fail closed before serving data',async()=>{
 for(const [relative,message] of [['data/textures/block/Default/128/t000.png',/atlas/],['data/textures/block/Default/128/overlays.png',/overlay/],['data/image-resource/screen-gui-blue.png',/background/],['data/font/Monda-Regular.ttf',/font/],['data/shader/scanline/scanline.frag.glsl',/scanline/]]){
  const file=path.join(game,relative);await rename(file,file+'.saved');
  try{await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),message);}finally{await rename(file+'.saved',file);}
 }
 const config=path.join(game,'data/config/BlockConfig.xml');await rename(config,config+'.saved');
 try{
  await mkdir(config);await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),/Invalid or oversized/);await rm(config,{recursive:true});
  await writeFile(config,'');await truncate(config,64*1024*1024+1);await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),/Invalid or oversized/);await rm(config);
  const outside=path.join(base,'outside-config');await writeFile(outside,'private');await symlink(outside,config);await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),/outside/);await rm(config);
  await symlink(outside,config+'.zip');await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),/outside/);await rm(config+'.zip');
 }finally{await rm(config,{recursive:true,force:true});await rename(config+'.saved',config);}
 const shaders=path.join(game,'data/shader');await rename(shaders,shaders+'.saved');
 try{await symlink(base,shaders);await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),/Unsafe native shader/);}finally{await rm(shaders);await rename(shaders+'.saved',shaders);}
 const oversized=path.join(game,'data/shader/budget.glsl');await writeFile(oversized,'');await truncate(oversized,32*1024*1024+1);
 try{await assert.rejects(()=>NativeAssetHost.open(game,loadDecoder),/corpus exceeds/);}finally{await rm(oversized);}
 await put('data/shader/ignored.txt');await put('data/textures/block/Default/128/t000_NRM.png');
 try{const normal=await NativeAssetHost.open(game,loadDecoder);assert.equal(normal.status().textures[0].normal,'/native/block/t000_NRM.png');assert.equal(normal.status().shaderCount,3);}finally{await rm(path.join(game,'data/textures/block/Default/128/t000_NRM.png'));await rm(path.join(game,'data/shader/ignored.txt'));}
});
test('native ZIP resources reject multiple payloads and ignore directory entries',async()=>{
 const file=path.join(game,'data/textures/block/Default/128/t000.png');await rename(file,file+'.saved');
 try{
  for(const valid of [false,true]){
   await writeFile(file+'.zip',zipSync(valid?{'folder/':new Uint8Array(),'folder/image.png':strToU8('single')}:{'a.png':strToU8('a'),'b.png':strToU8('b')}));
   const instance=await NativeAssetHost.open(game,loadDecoder);
   if(valid)assert.equal((await instance.asset('/native/block/t000.png')).data.toString(),'single');
   else await assert.rejects(()=>instance.asset('/native/block/t000.png'),/one image/);
  }
 }finally{await rm(file+'.zip',{force:true});await rename(file+'.saved',file);}
});
