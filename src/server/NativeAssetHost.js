/**
 * @fileoverview Read-only, allowlisted access to a local StarMade installation.
 * Fonts remain in the user's game directory and are never copied into a release.
 * Compressed PNG/TGA files are decoded by the real Decoder ZIP carrier in memory.
 * @module NativeAssetHost
 * @author Blackcancer <init-sys-rev@hotmail.com>
 */
import {readFile,realpath,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
/** @typedef {{data:Buffer,mime:string}} AssetResponse */
/** Read-only installation accessor; never accepts an HTTP-supplied filesystem path. */
export class NativeAssetHost {
  #root; #routes=new Map(); #cache=new Map(); #sdk; #manifest; #shaders;
  /** @param {string} root Canonical game installation. @param {object} sdk Real Decoder module. */
  constructor(root,sdk){this.#root=root;this.#sdk=sdk;}
  /**
   * Inspect an explicit installation and build an immutable route allowlist.
   * @param {string} directory Game root or its data directory.
   * @param {()=>Promise<object>} loadDecoder Real Decoder provider.
   * @returns {Promise<NativeAssetHost>} Configured, read-only host.
   * @throws {Error} For an incomplete installation or unsafe resource paths.
   */
  static async open(directory,loadDecoder){
    let root=await realpath(directory);
    if(path.basename(root)==='data')root=path.dirname(root);
    const host=new NativeAssetHost(root,await loadDecoder());
    await host.#initialize();return host;
  }
  /** @param {string} relative Allowlisted installation-relative path. @returns {Promise<string>} Canonical safe path. */
  async #safe(relative){
    const resolved=await realpath(path.join(this.#root,relative));
    const rel=path.relative(this.#root,resolved);
    if(rel.startsWith('..')||path.isAbsolute(rel))throw new Error('Asset resolves outside the selected installation');
    const info=await stat(resolved);if(!info.isFile()||info.size>64*1024*1024)throw new Error('Invalid or oversized native asset');
    return resolved;
  }
  /** @param {string} route Exact browser route. @param {string} relative Exact installation path. @param {string} mime MIME. @returns {Promise<boolean>} False if absent. */
  async #add(route,relative,mime){
    try{const file=await this.#safe(relative);this.#routes.set(route,{file,mime,zip:false});return true;}
    catch(e){if(e.code!=='ENOENT')throw e;}
    try{const file=await this.#safe(relative+'.zip');this.#routes.set(route,{file,mime,zip:true});return true;}
    catch(e){if(e.code!=='ENOENT')throw e;return false;}
  }
  /** @returns {Promise<void>} Verify required native resources. */
  async #initialize(){
    for(const [name,mime] of [['BlockConfig.xml','application/xml'],['BlockTypes.properties','text/plain']]){
      if(!await this.#add('/native/config/'+name,'data/config/'+name,mime))throw new Error('Missing native configuration: '+name);
    }
    const textures=[];const tileSize=128;
    for(let layer=0;layer<4;layer++){
      const name='t'+String(layer).padStart(3,'0');const base=`data/textures/block/Default/${tileSize}/`;
      const url=`/native/block/${name}.png`;
      if(!await this.#add(url,base+name+'.png','image/png'))throw new Error('Missing native atlas '+name);
      const entry={layer,url,normal:null};
      for(const ext of ['png','tga'])if(await this.#add(`/native/block/${name}_NRM.${ext}`,`${base}${name}_NRM.${ext}`,ext==='png'?'image/png':'application/octet-stream')){entry.normal=`/native/block/${name}_NRM.${ext}`;break;}
      textures.push(entry);
    }
    if(!await this.#add('/native/block/overlays.png',`data/textures/block/Default/${tileSize}/overlays.png`,'image/png'))throw new Error('Missing native overlay atlas');
    for(const name of ['blue','red','green','yellow','purple'])if(!await this.#add(`/native/screen/${name}.png`,`data/image-resource/screen-gui-${name}.png`,'image/png'))throw new Error('Missing native Display background '+name);
    for(const name of ['Regular','Bold'])if(!await this.#add(`/native/font/Monda-${name}.ttf`,`data/font/Monda-${name}.ttf`,'font/ttf'))throw new Error('Missing local Display font '+name);
    const iconSheets=[];
    // Optional native inventory atlases. The allowlist never accepts client paths.
    for(let layer=0;layer<32;layer++){
      const name=`build-icons-${String(layer).padStart(2,'0')}-16x16-gui-.png`,url='/native/icons/'+name;
      if(await this.#add(url,'data/image-resource/'+name,'image/png'))iconSheets.push({layer,url});
    }
    const shaders={};let total=0;
    const walk=async relative=>{
      const directory=await realpath(path.join(this.#root,relative));
      const rel=path.relative(this.#root,directory);
      if(rel.startsWith('..')||path.isAbsolute(rel))throw new Error('Unsafe native shader directory');
      for(const item of await readdir(directory,{withFileTypes:true})){
        if(item.isSymbolicLink())throw new Error('Symbolic links are not accepted in the shader corpus');
        const next=relative+'/'+item.name;
        if(item.isDirectory())await walk(next);
        else if(/\.(glsl|vsh|fsh|gsh|csh)$/.test(item.name)){
          const data=await readFile(await this.#safe(next),'utf8');total+=Buffer.byteLength(data);
          if(total>32*1024*1024)throw new Error('Native shader corpus exceeds budget');shaders[next]=data;
        }
      }
    };
    await walk('data/shader');
    if(!shaders['data/shader/scanline/scanline.frag.glsl'])throw new Error('Missing Display scanline shader');
    this.#shaders=Buffer.from(JSON.stringify(shaders));
    const config=await this.asset('/native/config/BlockConfig.xml');
    this.#manifest={ready:true,renderer:'StarMade-3D 1.4.2',three:'0.164.1',decoder:'2.5.2',tileSize,textures,iconSheets,
      configSha256:createHash('sha256').update(config.data).digest('hex'),shaderCount:Object.keys(shaders).length,
      config:'/native/config/BlockConfig.xml',types:'/native/config/BlockTypes.properties',shaders:'/native/shaders.json',
      overlay:'/native/block/overlays.png',fontFamily:'StarMadeDisplay',fonts:{regular:'/native/font/Monda-Regular.ttf',bold:'/native/font/Monda-Bold.ttf'},
      backgrounds:Object.fromEntries(['blue','red','green','yellow','purple'].map(name=>[name,`/native/screen/${name}.png`])),
      parity:'Source-derived renderer integration; full native-game pixel parity is not certified.'};
  }
  /** @returns {object} Browser-safe capabilities without installation paths. */
  status(){return structuredClone(this.#manifest);}
  /**
   * Resolve one pre-approved native resource, rejecting all other paths.
   * @param {string} route Exact URL pathname.
   * @returns {Promise<AssetResponse|null>} Resource or null, never arbitrary disk data.
   */
  async asset(route){
    if(route==='/native/shaders.json')return {data:this.#shaders,mime:'application/json'};
    const entry=this.#routes.get(route);if(!entry)return null;
    if(this.#cache.has(route))return this.#cache.get(route);
    let data=await readFile(entry.file);
    if(entry.zip){
      const archive=new this.#sdk.BlueprintZip(data,{maxInputBytes:64*1024*1024,maxEntryBytes:64*1024*1024,maxTotalBytes:64*1024*1024,maxEntries:4});
      const candidates=[...archive.getEntries()].filter(([,value])=>value!==null);
      if(candidates.length!==1)throw new Error('Expected one image per native texture archive');data=candidates[0][1];
    }
    const result={data,mime:entry.mime};this.#cache.set(route,result);return result;
  }
}
