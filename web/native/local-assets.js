/**
 * @fileoverview Read native resources from a user-selected game directory offline.
 * Reads only required assets; never uploads files or persists game fonts. Texture
 * archives are bounded before inflation. Returned object URLs are owned by this
 * selection and must be released after the renderer is disposed.
 * @module native-local-assets
 */
import {unzipSync} from '../../vendor/sdk/three/addons/libs/fflate.module.js';
/**
 * Build a native resource manifest from a browser directory selection.
 * @param {FileList|File[]} files User-selected files with webkitRelativePath.
 * @returns {Promise<{manifest:object,dispose:()=>void}>} Resource URLs and disposer.
 * @throws {Error} If the selection is incomplete, ambiguous or exceeds bounds.
 */
export async function nativeManifestFromFiles(files){
  if(files.length>100000)throw new Error('Directory selection exceeds 100,000 files');
  const map=new Map(),urls=[];const limit=64*1024*1024;
  for(const file of files){
    const parts=file.webkitRelativePath.split('/');const at=parts.indexOf('data');if(at<0)continue;
    const name=parts.slice(at).join('/');if(map.has(name))throw new Error('Multiple game data directories were selected');map.set(name,file);
  }
  /** @returns {void} Release only URLs created by this selection. */
  function dispose(){for(const url of urls)URL.revokeObjectURL(url);urls.length=0;}
  const makeUrl=(data,mime)=>{const url=URL.createObjectURL(new Blob([data],{type:mime}));urls.push(url);return url;};
  const bytes=async name=>{
    const file=map.get(name)??map.get(name+'.zip');if(!file)throw new Error('Missing local game asset: '+name);
    if(file.size>limit)throw new Error('Native file exceeds 64 MiB: '+name);
    const data=new Uint8Array(await file.arrayBuffer());if(!file.name.endsWith('.zip'))return data;
    let count=0,total=0;
    const archive=unzipSync(data,{filter:entry=>{count++;total+=entry.originalSize;if(count>4||total>limit)throw new Error('Texture archive exceeds extraction limits');return !entry.name.endsWith('/');}});
    const entries=Object.values(archive);if(entries.length!==1)throw new Error('Expected one image per texture archive: '+name);return entries[0];
  };
  const asset=async(name,mime)=>makeUrl(await bytes(name),mime);
  try{
    const config=await asset('data/config/BlockConfig.xml','application/xml');
    const types=await asset('data/config/BlockTypes.properties','text/plain');
    const shaders={};let total=0;
    for(const [name,file] of map)if(name.startsWith('data/shader/')&&/\.(glsl|vsh|fsh|gsh|csh)$/.test(name)){
      total+=file.size;if(total>32*1024*1024)throw new Error('Shader corpus exceeds 32 MiB');shaders[name]=await file.text();
    }
    if(!shaders['data/shader/scanline/scanline.frag.glsl'])throw new Error('Missing native Display shader');
    const tileSize=128,textures=[];
    for(let layer=0;layer<4;layer++){
      const name='t'+String(layer).padStart(3,'0'),base=`data/textures/block/Default/${tileSize}/`;
      const entry={layer,url:await asset(base+name+'.png','image/png'),normal:null,normalFormat:null};
      for(const ext of ['png','tga'])if(map.has(base+name+'_NRM.'+ext)||map.has(base+name+'_NRM.'+ext+'.zip')){entry.normal=await asset(base+name+'_NRM.'+ext,ext==='png'?'image/png':'application/octet-stream');entry.normalFormat=ext;break;}
      textures.push(entry);
    }
    const backgrounds={};for(const name of ['blue','red','green','yellow','purple'])backgrounds[name]=await asset('data/image-resource/screen-gui-'+name+'.png','image/png');
    const iconSheets=[];let iconBytes=0;
    // Inventory sprites are separate from block-face texture sheets.
    for(const [path,file] of map){
      const match=path.match(/^data\/image-resource\/build-icons-(\d{2})-16x16-gui-\.png$/);
      if(!match||Number(match[1])>=32)continue;
      iconBytes+=file.size;if(iconBytes>64*1024*1024)throw new Error('Inventory icon sheets exceed 64 MiB');
      iconSheets.push({layer:Number(match[1]),url:await asset(path,'image/png')});
    }
    const fonts={regular:await asset('data/font/Monda-Regular.ttf','font/ttf'),bold:await asset('data/font/Monda-Bold.ttf','font/ttf')};
    return {manifest:{ready:true,source:'User-selected local files; no network transfer',renderer:'StarMade-3D 1.4.0',three:'0.164.1',decoder:'2.5.0',tileSize,textures,backgrounds,fonts,fontFamily:'StarMadeDisplay',
      config,types,iconSheets,shaders:makeUrl(JSON.stringify(shaders),'application/json'),overlay:await asset(`data/textures/block/Default/${tileSize}/overlays.png`,'image/png'),shaderCount:Object.keys(shaders).length},dispose};
  }catch(error){dispose();throw error;}
}
globalThis.SML_NATIVE_ASSETS_FROM_FILES=nativeManifestFromFiles;
