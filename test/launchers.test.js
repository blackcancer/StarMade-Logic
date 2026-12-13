/** @fileoverview Real launcher lifecycle and packaged decoder integrity failures. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {syncBuiltinESMExports} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {loadDecoder} from '../scripts/load-decoder.mjs';
const root=new URL('../',import.meta.url);
test('decoder loader rejects corruption, recovers after read errors and reuses validated runtime',async()=>{
 const read=fs.readFile;try{
  fs.readFile=async(file,...args)=>String(file).endsWith('checksums.json')?'{}':read(file,...args);syncBuiltinESMExports();
  await assert.rejects(()=>loadDecoder(),e=>e.code==='E_DEPENDENCY'&&/checksum/.test(e.message));
  fs.readFile=async()=>{throw new Error('unreadable runtime');};syncBuiltinESMExports();await assert.rejects(()=>loadDecoder(),/unreadable runtime/);
 }finally{fs.readFile=read;syncBuiltinESMExports();}
 const one=await loadDecoder();assert.equal(await loadDecoder(),one);assert.equal(typeof one.parseSmtpl,'function');
});
function cli(args,env={}){return spawnSync(process.execPath,['scripts/start.mjs',...args],{cwd:root,encoding:'utf8',env:{...process.env,STARMADE_DIR:'',...env},timeout:5000});}
async function runServer(args,env={}){
 const child=spawn(process.execPath,['scripts/start.mjs',...args],{cwd:root,env:{...process.env,STARMADE_DIR:'',...env},stdio:['ignore','pipe','pipe']});let text='';child.stdout.on('data',data=>text+=data);child.stderr.on('data',data=>text+=data);
 const exit=once(child,'exit');
 const ready=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{child.kill('SIGTERM');reject(new Error('launcher timeout: '+text));},5000);child.stdout.on('data',()=>{if(text.includes('ready.')){clearTimeout(timeout);resolve(true);}});child.on('exit',()=>{clearTimeout(timeout);resolve(false);});});
 if(ready)child.kill('SIGTERM');const [code]=await exit;return {ready,code,text};
}
test('launcher validates arguments/ports, exposes setup errors and closes on termination',async()=>{
 for(const args of [['--bad'],['--game'],['bad','path']])assert.match(cli(args).stderr,/Usage:/);
 for(const port of ['0','65536','NaN','1.5'])assert.match(cli([],{PORT:port}).stderr,/Invalid PORT/);
 const portServer=createServer();await new Promise(r=>portServer.listen(0,'127.0.0.1',r));const port=portServer.address().port;
 const occupied=cli([],{PORT:String(port)});assert.equal(occupied.status,1);assert.match(occupied.stderr,/EADDRINUSE/);await new Promise(r=>portServer.close(r));
 const basic=await runServer([],{PORT:String(port)});assert.equal(basic.ready,true,basic.text);assert.equal(basic.code,0);assert.match(basic.text,/2D \+ simulation/);
 const invalid=await runServer(['--game','/absent-test-installation'],{PORT:String(port),STARMADE_LOGIC_PUBLIC_ORIGIN:'https://example.invalid'});assert.equal(invalid.ready,true);assert.match(invalid.text,/Native asset setup failed/);assert.match(invalid.text,/https:\/\/example.invalid/);
 const defaultPort=await runServer([],{PORT:undefined});assert(defaultPort.ready||/EADDRINUSE/.test(defaultPort.text));
 const dir=await fs.mkdtemp(path.join(tmpdir(),'sml-launch-'));
 try{
  const put=async name=>{const file=path.join(dir,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,'fixture');};
  for(const name of ['data/config/BlockConfig.xml','data/config/BlockTypes.properties','data/shader/scanline/scanline.frag.glsl',...['t000','t001','t002','t003','overlays'].map(n=>'data/textures/block/Default/128/'+n+'.png'),...['blue','red','green','yellow','purple'].map(n=>'data/image-resource/screen-gui-'+n+'.png'),...['Regular','Bold'].map(n=>'data/font/Monda-'+n+'.ttf')])await put(name);
  const native=await runServer(['--game',dir],{PORT:String(port)});assert.equal(native.ready,true,native.text);assert.match(native.text,/Native StarMade-3D assets ready/);
  const huge=path.join(dir,'huge.json');await fs.writeFile(huge,'');await fs.truncate(huge,64*1024*1024+1);
  const result=spawnSync(process.execPath,['scripts/simulate.mjs','--project',huge,'--scenario','examples/display-simulation.smscenario.json'],{cwd:root,encoding:'utf8'});assert.equal(result.status,2);assert.match(result.stderr,/byte budget/);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
