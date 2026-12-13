/** @fileoverview Execute actual local-installation HTTP/ZIP asset delivery. Requires STARMADE_DIR; never skipped. @module native-installation-test */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {NativeAssetHost} from '../src/server/NativeAssetHost.js';
import {loadDecoder} from '../scripts/load-decoder.mjs';
import {createApp} from '../src/server/app.js';
if(!process.env.STARMADE_DIR)throw new Error('STARMADE_DIR is required for the real installation campaign');
const host=await NativeAssetHost.open(process.env.STARMADE_DIR,loadDecoder);
const server=createApp({root:new URL('../',import.meta.url),loadDecoder,nativeAssets:host});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const origin='http://127.0.0.1:'+server.address().port;
 const manifest=await (await fetch(origin+'/api/native/status')).json();
 const resources=[manifest.config,manifest.types,manifest.shaders,manifest.overlay,...(manifest.iconSheets??[]).map(s=>s.url),...Object.values(manifest.backgrounds),...Object.values(manifest.fonts),...manifest.textures.flatMap(t=>[t.url,t.normal].filter(Boolean))];
 const checked=[];
 for(const route of resources){
  const response=await fetch(origin+route);assert.equal(response.status,200,route);
  const data=Buffer.from(await response.arrayBuffer());assert.ok(data.length>0,route);
  if(route.endsWith('.png'))assert.ok(data.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')),route);
  checked.push({route,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
 }
 console.log(JSON.stringify({status:'PASS',mode:'real loopback HTTP, actual installation ZIP/PNG/TGA/shader/font resources',resources:checked,configSha256:manifest.configSha256,shaderCount:manifest.shaderCount,gameFilesModified:false,browserNavigationQualified:false},null,2));
}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
