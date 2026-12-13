/** @fileoverview Native XML and local-file asset validation using real parsers and ZIP archives. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {zipSync,strToU8} from '../vendor/sdk/three/addons/libs/fflate.module.js';
import {nativeRenderCatalogue} from '../web/native/catalogue.js';
import {nativeManifestFromFiles} from '../web/native/local-assets.js';
import {loadLayerAssets} from '../web/native/layer-assets.js';
const dom=new JSDOM('');globalThis.DOMParser=dom.window.DOMParser;
const xml='<Config><Block type="SW" textureId="0,0,0,0,0,0" icon="12" name="Switch"><CanActivate>true</CanActivate><DrawLogicConnection>true</DrawLogicConnection><HasActivationTexture>true</HasActivationTexture></Block></Config>',types='SW=405';
test('native catalogue resolves symbolic/numeric IDs, explicit fields and defaults',()=>{
 const map=nativeRenderCatalogue(xml,types);assert.equal(map.get(405).category,'Config');assert.equal(map.get(405).name,'Switch');assert.equal(map.get(405).canActivate,true);assert.equal(map.get(405).iconIndex,12);assert.equal(map.get(405).hp,100);
 const entries=nativeRenderCatalogue('<Config><Block type="UNKNOWN"/><Block type="0"/><Block type="42" textureId="2"><Hitpoints>9</Hitpoints><Placable>false</Placable><LightSourceColor>0,1,0,1</LightSourceColor><LodShape>a</LodShape><LodShapeActive>b</LodShapeActive></Block><Block type="43" textureId="1" icon="8192"/><Block type="44" icon="oops"/></Config>','#comment\n!x\nUNUSED = 5\nnot a property');
 assert.equal(entries.size,3);assert.equal(entries.get(42).name,'42');assert.equal(entries.get(42).placable,false);assert.equal(entries.get(42).hp,9);assert.equal(entries.get(43).iconIndex,null);assert.equal(entries.get(44).iconIndex,null);
});
test('native catalogue rejects unsafe, malformed and ambiguous definitions',()=>{
 for(const [source,pattern] of [['<!DOCTYPE x><Config/>',/DOCTYPE/],['<Config>',/Malformed/],['<Config/>',/No native/],[xml.replace('</Config>',xml.slice(8)),/Duplicate/],[xml.replace('<CanActivate>true</CanActivate>','<Hitpoints>NaN</Hitpoints>'),/numeric/],[xml.replace('0,0,0,0,0,0','1.5'),/textures/]])assert.throws(()=>nativeRenderCatalogue(source,types),pattern);
});
function file(name,data='fixture',size){const bytes=typeof data==='string'?strToU8(data):data;return {name:name.split('/').at(-1),webkitRelativePath:'StarMade/'+name,size:size??bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),text:async()=>new TextDecoder().decode(bytes)};}
function selection(){return [file('ignored.txt'),file('data/config/BlockConfig.xml',xml),file('data/config/BlockTypes.properties',types),file('data/shader/scanline/scanline.frag.glsl','void main(){}'),file('data/shader/readme.txt'),...['t000','t001','t002','t003','overlays'].map(n=>file('data/textures/block/Default/128/'+n+'.png')),...['blue','red','green','yellow','purple'].map(n=>file('data/image-resource/screen-gui-'+n+'.png')),...['Regular','Bold'].map(n=>file('data/font/Monda-'+n+'.ttf'))];}
const atlas='data/textures/block/Default/128/';
test('local assets produce readable blobs, bound optional sheets, normals, ZIP and disposal',async()=>{
 const files=selection();files.push(file(atlas+'t000_NRM.png'),file(atlas+'t001_NRM.tga.zip',zipSync({'normal.tga':strToU8('normal')})),file('data/image-resource/build-icons-01-16x16-gui-.png'),file('data/image-resource/build-icons-32-16x16-gui-.png'));
 const index=files.findIndex(f=>f.webkitRelativePath.endsWith('t002.png'));files[index]=file(atlas+'t002.png.zip',zipSync({'folder/':new Uint8Array(),'folder/image.png':strToU8('image')}));
 const assets=await nativeManifestFromFiles(files),m=assets.manifest;
 assert.equal(await(await fetch(m.config)).text(),xml);assert.equal(m.textures[0].normalFormat,'png');assert.equal(m.textures[1].normalFormat,'tga');assert.equal(m.textures[2].normal,null);assert.equal(await(await fetch(m.textures[2].url)).text(),'image');assert.equal(m.iconSheets.length,1);
 assert.equal(JSON.parse(await(await fetch(m.shaders)).text())['data/shader/scanline/scanline.frag.glsl'],'void main(){}');
 assets.dispose();assets.dispose();await assert.rejects(()=>fetch(m.config));
 const basic=await nativeManifestFromFiles(selection());assert.deepEqual(basic.manifest.iconSheets,[]);basic.dispose();
});
test('invalid local selections fail and release URLs already allocated',async()=>{
 const original=URL.createObjectURL,revoke=URL.revokeObjectURL;let created=[],revoked=[];
 URL.createObjectURL=blob=>{const url=original(blob);created.push(url);return url;};URL.revokeObjectURL=url=>{revoked.push(url);revoke(url);};
 try{
  const cases=[{length:100001},[file('data/config/BlockConfig.xml'),file('data/config/BlockConfig.xml')],[],selection().filter(f=>!f.webkitRelativePath.includes('/shader/')),selection().map(f=>f.webkitRelativePath.endsWith('BlockConfig.xml')?{...f,size:67108865}:f),selection().map(f=>f.webkitRelativePath.endsWith('.glsl')?{...f,size:33554433}:f),[...selection(),file('data/image-resource/build-icons-00-16x16-gui-.png','x',33554433),file('data/image-resource/build-icons-01-16x16-gui-.png','x',33554432)]];
  for(const files of cases){created=[];revoked=[];await assert.rejects(()=>nativeManifestFromFiles(files));assert.deepEqual(revoked,created);}
  for(const entries of [{'a':strToU8('a'),'b':strToU8('b')},{a:strToU8(''),b:strToU8(''),c:strToU8(''),d:strToU8(''),e:strToU8('')}]){
   const files=selection().filter(f=>!f.webkitRelativePath.endsWith('t000.png'));files.push(file(atlas+'t000.png.zip',zipSync(entries)));created=[];revoked=[];await assert.rejects(()=>nativeManifestFromFiles(files),/archive|extraction/);assert.deepEqual(revoked,created);
  }
 }finally{URL.createObjectURL=original;URL.revokeObjectURL=revoke;}
});
test('layer assets load real metadata and preserve rendering choices, caching and resource errors',async()=>{
 const fetchOriginal=globalThis.fetch,ImageOriginal=globalThis.Image,documentOriginal=globalThis.document;let draws=0,transforms=0;
 globalThis.fetch=async url=>({ok:url!=='bad',status:404,text:async()=>url==='types'?types:url==='rail'?xml.replace('</Block>','<BlockStyle>6</BlockStyle></Block>'):url==='wedge'?xml.replace('</Block>','<BlockStyle>1</BlockStyle></Block>'):xml});
 globalThis.Image=class{naturalWidth=2048;naturalHeight=2048;async decode(){if(this.src==='bad')throw new Error('image failure');}};
 globalThis.document={createElement:()=>({getContext:()=>({setTransform:()=>transforms++,drawImage:()=>draws++}),toDataURL:()=>`data:image/png;base64,${draws}`})};
 try{
  await assert.rejects(()=>loadLayerAssets({config:'bad',types:'types'}),/HTTP 404/);
  const result=await loadLayerAssets({config:'xml',types:'types',textures:[{layer:0,url:'image'},{layer:1,url:'bad'}],iconSheets:[{layer:0,url:'image'},{layer:1,url:'bad'}]});
  assert.equal(result.warnings.length,2);assert.equal(result.sheets.length,1);assert.equal(result.layerAppearance({type:8191},true),null);
  const block={type:405,orientation:0},active=result.layerAppearance(block,true);assert.equal(active.textureId,0);assert.deepEqual(result.layerAppearance(block,true),active);assert.equal(draws,1);assert.equal(transforms,1);
  assert.equal(result.layerAppearance(block,false).textureId,1);result.layerAppearance({...block,orientation:24},true);assert.equal(transforms,2);
  for(const config of ['rail','wedge']){const style=await loadLayerAssets({config,types:'types',textures:[{layer:0,url:'image'}]});assert(style.layerAppearance(block,true).image);}
  const missing=await loadLayerAssets({config:'xml',types:'types',textures:[]});assert.equal(missing.layerAppearance(block,true).image,null);
 }finally{globalThis.fetch=fetchOriginal;globalThis.Image=ImageOriginal;globalThis.document=documentOriginal;}
});
