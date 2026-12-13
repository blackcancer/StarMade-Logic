/** @fileoverview Real loopback HTTP tests with a synthetic codec port; no native game fixture is substituted. */
'use strict';
import test, {before,after} from 'node:test';
import assert from 'node:assert/strict';
import { request as httpRequest } from 'node:http';
import { createApp } from '../src/server/app.js';
import { SmtplAdapter,writeProject,LogicError } from '../src/index.js';
import { fixture,syntheticPort } from './helpers.js';

const portState=syntheticPort(null);
const adapter=new SmtplAdapter(portState.sdk);
const template=adapter.toTemplate(fixture());
portState.sdk.parseSmtpl=()=>template;
let missing=false;
let port;
const server=createApp({root:new URL('../',import.meta.url),loadDecoder:async()=>{
  if(missing) throw new LogicError('E_DEPENDENCY','SDK not installed');
  return portState.sdk;
}});

before(async()=>{
  await new Promise((resolve,reject)=>{ server.once('error',reject); server.listen(0,'127.0.0.1',resolve); });
  port=server.address().port;
});
after(async()=>{ server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); });

/**
 * @param {string} path Requested route.
 * @param {{method?:string,headers?:object,body?:string|Uint8Array}} [options={}] HTTP options.
 * @returns {Promise<{status:number,headers:object,text:string}>} Captured HTTP response.
 */
function request(path,options={}) {
  return new Promise((resolve,reject)=>{
    const outgoing=httpRequest({hostname:'127.0.0.1',port:options.port??port,path,method:options.method??'GET',headers:{Connection:'close',...options.headers}},response=>{
      const chunks=[]; response.on('data',chunk=>chunks.push(chunk));
      response.on('end',()=>resolve({status:response.statusCode,headers:response.headers,text:Buffer.concat(chunks).toString('utf8')}));
      response.on('error',reject);
    });
    outgoing.on('error',reject); outgoing.end(options.body);
  });
}

test('local static UI and browser-safe modules are served with strict security headers',async()=>{
  for(const [path,mime] of [['/','text/html'],['/web/style.css','text/css'],['/src/index.js','text/javascript'],['/assets/icons/logic/manifest.js','text/javascript'],['/assets/block-visual-catalogue.json','application/json'],['/assets/icons/logic/symbols/or.svg','image/svg+xml'],['/web/simulation-ui.js','text/javascript'],['/web/simulation-worker.js','text/javascript'],['/src/simulation/SimulationSession.js','text/javascript']]) {
    const response=await request(path); assert.equal(response.status,200); assert.ok(response.headers['content-type'].startsWith(mime));
    assert.equal(response.headers['x-content-type-options'],'nosniff'); assert.ok(response.headers['content-security-policy'].includes("frame-ancestors 'none'"));
  }
});

test('Host and Origin rules reject remote/cross-site callers',async()=>{
  assert.match(JSON.parse((await request('/api/native/status')).text).message,/StarMade installation/);
  assert.equal((await request('/api/status',{headers:{Host:'evil.example'}})).status,403);
  assert.equal((await request('/api/status',{headers:{Origin:'https://evil.example'}})).status,403);
  assert.equal((await request('/api/status',{headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
  assert.equal((await request('/api/status',{headers:{Origin:`http://127.0.0.1:${port}`}})).status,200);
  assert.equal((await request('/api/status',{headers:{Host:`localhost:${port}`}})).status,200);
});

test('configured HTTPS origin permits the public proxy and protects public exports',async()=>{
  assert.throws(()=>createApp({root:new URL('../',import.meta.url),loadDecoder:async()=>portState.sdk,
    publicOrigin:'http://initsysrev.net:8005'}),{code:'E_ORIGIN'});
  assert.throws(()=>createApp({root:new URL('../',import.meta.url),loadDecoder:async()=>portState.sdk,
    publicOrigin:'https://initsysrev.net:8005/path'}),{code:'E_ORIGIN'});
  const publicOrigin='https://initsysrev.net:8005';
  const published=createApp({root:new URL('../',import.meta.url),loadDecoder:async()=>portState.sdk,
    publicOrigin,nativeError:'Installation unavailable'});
  await new Promise((resolve,reject)=>{published.once('error',reject);published.listen(0,'127.0.0.1',resolve);});
  const publishedPort=published.address().port;
  const headers={Host:'initsysrev.net:8005'};
  try {
    assert.equal((await request('/api/status',{port:publishedPort,headers})).status,200);
    assert.equal(JSON.parse((await request('/api/native/status',{port:publishedPort,headers})).text).message,'Installation unavailable');
    assert.equal((await request('/native/missing.png',{port:publishedPort,headers})).status,404);
    assert.equal((await request('/api/status',{port:publishedPort,headers:{...headers,Origin:publicOrigin}})).status,200);
    assert.equal((await request('/api/status',{port:publishedPort,headers:{...headers,Origin:'https://evil.example'}})).status,403);
    assert.equal((await request('/api/status',{port:publishedPort,headers:{Host:'evil.example'}})).status,403);
    const body=writeProject(fixture());
    assert.equal((await request('/api/export',{port:publishedPort,method:'POST',headers:{...headers,'Content-Type':'application/json'},body})).status,403);
    assert.equal((await request('/api/export',{port:publishedPort,method:'POST',headers:{...headers,Origin:publicOrigin,'Content-Type':'application/json'},body})).status,200);
    assert.equal((await request('/api/status',{port:publishedPort,headers:{Host:`127.0.0.1:${publishedPort}`}})).status,200);
  } finally {
    published.closeAllConnections(); await new Promise(resolve=>published.close(resolve));
  }
});

test('native response failure after headers closes the connection',async()=>{
  const broken=createApp({root:new URL('../',import.meta.url),loadDecoder:async()=>portState.sdk,
    nativeAssets:{status:()=>({ready:true}),asset:async()=>({mime:'image/png',get data(){throw new Error('Asset failed after headers');}})}});
  await new Promise((resolve,reject)=>{broken.once('error',reject);broken.listen(0,'127.0.0.1',resolve);});
  try {
    assert.equal(JSON.parse((await request('/api/native/status',{port:broken.address().port})).text).ready,true);
    await assert.rejects(request('/native/broken.png',{port:broken.address().port}));
  } finally {
    broken.closeAllConnections();await new Promise(resolve=>broken.close(resolve));
  }
});

test('source traversal, server internals and unsupported methods are not exposed',async()=>{
  for(const path of ['/references.lock.json','/src/server/app.js','/.sdk/receipt.json','/web/no-such-file.js','/src/%2e%2e/%2e%2e/etc/passwd','/%E0%A4%A']) {
    const response=await request(path); assert.ok([400,404].includes(response.status));
  }
  assert.equal((await request('/api/status',{method:'DELETE'})).status,405);
});

test('SDK availability is explicit and cannot be confused with native-simulation support',async()=>{
  missing=false; const ready=JSON.parse((await request('/api/status')).text);
  assert.equal(ready.decoder,true); assert.equal(ready.simulation,true); assert.equal(ready.simulationModel,'source-derived-ideal-ticks-v4'); assert.equal(ready.nativeGameQualified,false); assert.equal(ready.native3D,false);
  missing=true; const unavailable=JSON.parse((await request('/api/status')).text); assert.equal(unavailable.decoder,false);
  const failed=await request('/api/import',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:Uint8Array.of(1)});
  assert.equal(failed.status,503); missing=false;
});

test('HTTP import/export invokes the codec boundary and returns initial authoring state',async()=>{
  const imported=await request('/api/import?name=Example',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:Uint8Array.of(1)});
  assert.equal(imported.status,200); assert.equal(JSON.parse(imported.text).name,'Example');
  const unnamed=await request('/api/import',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:Uint8Array.of(1)});
  assert.equal(JSON.parse(unnamed.text).name,'Imported template');
  const exported=await request('/api/export',{method:'POST',headers:{'Content-Type':'application/json'},body:writeProject(fixture())});
  assert.equal(exported.status,200); assert.ok(exported.headers['content-disposition'].includes('circuit.smtpl'));
  assert.equal(portState.observations.lastWritten.texts.size,1);
});

test('invalid MIME types, malformed JSON and oversized declared uploads are rejected',async()=>{
  for(const path of ['/api/import','/api/export']) assert.equal((await request(path,{method:'POST',body:'x'})).status,400);
  assert.equal((await request('/api/export',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400);
  assert.equal((await request('/api/import',{method:'POST',headers:{'Content-Type':'application/octet-stream','Content-Length':String(64*1024*1024+1)}})).status,413);
});

test('chunked request overflow returns HTTP 413 instead of destroying the response prematurely',async()=>{
  const response=await request('/api/import',{
    method:'POST',headers:{'Content-Type':'application/octet-stream','Transfer-Encoding':'chunked'},
    body:Buffer.alloc(64*1024*1024+1),
  });
  assert.equal(response.status,413);
  assert.equal(response.headers.connection,'close');
});
