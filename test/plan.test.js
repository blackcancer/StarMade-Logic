/** @fileoverview Independent scan, plan import and safety checks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultRailClock} from '../src/projects/DefaultRailClock.js';
import {LogicDocument} from '../src/index.js';
import {planCode,fromLink,readPlan,scanPhoto} from '../web/plan.js';
import {pdfFile} from '../web/drawing.js';
import {appFixture} from './support/app-fixture.mjs';

test('a photographed clock QR restores every saved field',async()=>{
 const doc=defaultRailClock(),code=planCode(doc);
 assert.deepEqual(fromLink(code.url).snapshot(),doc.snapshot());
 const width=(code.size+8)*5,data=new Uint8ClampedArray(width*width*4).fill(255);
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){
  const i=Math.floor(x/5)-4,j=Math.floor(y/5)-4;
  if(i>=0&&j>=0&&i<code.size&&j<code.size&&code.dark(j,i))data.fill(0,(y*width+x)*4,(y*width+x)*4+3);
 }
 assert.deepEqual(scanPhoto({width,height:width,data}).snapshot(),doc.snapshot());
 const ink=data.slice();
 for(let i=0;i<data.length;i+=4)if(data[i]===0){
  for(const delta of [4,width*4,width*4+4])ink.fill(0,i+delta,i+delta+3);
 }
 assert.deepEqual(scanPhoto({width,height:width,data:ink}).snapshot(),doc.snapshot());
 assert.throws(()=>scanPhoto({width,height:width,data:data.fill(255)}),/QR/);
 assert.throws(()=>fromLink('https://example.org/#logic1=123'),/Logic/);
 assert.throws(()=>fromLink(code.url.slice(0,-5)));
});

test('large plans retain a complete attachment without a misleading partial QR',async()=>{
 const data=defaultRailClock().snapshot();
 let seed=21;
 for(const block of data.blocks)block.label=Array.from({length:200},()=>String.fromCharCode(65+((seed=seed*16807%2147483647)%26))).join('');
 const doc=new LogicDocument(data),plan=planCode(doc);
 assert(!plan.url);
 const file=pdfFile([new Uint8Array([0])],210,297,100,100,plan);
 assert.deepEqual((await readPlan(file)).snapshot(),doc.snapshot());
 assert.doesNotMatch(await file.text(),/\/URI/);
 assert.throws(()=>planCode({readOnly:()=> 'a'.repeat(67108865)}),/64 MiB/);
 await assert.rejects(readPlan({size:2**28}),/128 MiB/);
 await assert.rejects(readPlan(new Blob(['%PDF-1.4'])),/embedded/);
 await assert.rejects(readPlan(file.slice(0,file.size-280)),/Incomplete/);
 await assert.rejects(readPlan(new Blob(['wrong'])),/embedded/);
 const t=await appFixture();
 try{
  await t.open(doc);t.click('drawing');
  assert.match(t.$('drawing-privacy').textContent,/Too large/);
  assert(!t.$('drawing-preview').querySelector('[data-project-qr]'));
  window.print=()=>assert(!document.querySelector("#drawing-print-root a"));t.click("drawing-print");
 }finally{t.close();}
 for(const block of data.blocks)block.label=block.label.slice(0,80);
 const dense=new LogicDocument(data),code=planCode(dense);
 assert(code.url.length>2331);assert.deepEqual(fromLink(code.url).snapshot(),dense.snapshot());
});

test('open a plan, camera image or fragment in separate tabs and reject damaged links',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  const doc=LogicDocument.create().rename('Étage 漢'),code=planCode(doc);
  assert.throws(()=>fromLink(code.url.slice(0,-3)+'AAA'),/Damaged/);
  const pdf=pdfFile([new Uint8Array([0])],210,297,100,100,code);
  assert((await pdf.text()).includes('/URI ('+code.url+')'));
  click('open-plan');click('open-camera');
  const input=(key,files)=>{const el=$(key+'-file');Object.defineProperty(el,'files',{value:files,configurable:true});return el.onchange();};
  await input('plan',[]);await input('plan',[pdf]);
  assert.equal((await t.project()).name,doc.name);
  window.createImageBitmap=async()=>({width:200,height:200,close(){closed=true;}});
  let closed=false;
  window.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){},getImageData(){return {data:new Uint8ClampedArray(200*200*4),width:200,height:200};}});
  await input('camera',[{}]);assert(closed);assert.match($('message').textContent,/QR/);
  window.history.replaceState(null,'',code.url.slice(code.url.indexOf('#')));
  window.dispatchEvent(new window.Event('hashchange'));
  assert.equal(document.querySelectorAll('[data-project-tab]').length,3);
 }finally{t.close();}
});

test('vector print reopens from identical Logic annotations only and never follows external links',async()=>{
 const doc=defaultRailClock(),{url}=planCode(doc);
 const printed=url.replace('#','?open=plan#');
 const annotation=link=>'/Subtype /Link\n/A << /S /URI /URI ('+link+') >>';
 const pdf=(...links)=>new Blob(['%PDF-1.7\n',...links.map(annotation),'\n%%EOF']);
 assert.deepEqual((await readPlan(pdf(url,printed,url))).snapshot(),doc.snapshot());
 await assert.rejects(readPlan(pdf('https://example.net/',url.replace('8005','8006'))),/embedded/);
 await assert.rejects(readPlan(pdf(url,planCode(doc.rename('other')).url)),/different projects/);
 await assert.rejects(readPlan(pdf(url.slice(0,-5))));
 await assert.rejects(readPlan(new Blob([annotation(url)])),/embedded/);
 await assert.rejects(readPlan(new Blob(['%PDF-1.4\n/URI ('+url+')'])),/embedded/);
 const t=await appFixture();
 try{
  t.click('drawing');
  window.print=()=>{
   const pages=document.querySelectorAll('#drawing-print-root>div');
   assert.equal(pages.length,3);
   assert.equal(pages[1].querySelectorAll("[data-physical]").length,22);
   for(const page of pages){
    assert.equal(page.querySelector(':scope > a').href,window.location.search?url:printed);
    assert.equal(page.querySelectorAll('[data-project-qr]').length,0);
    assert(page.querySelector('svg[data-sheet]'));
   }
  };
  t.click('drawing-print');
  window.history.replaceState(null,'','?open=plan');t.click('drawing-print');
 }finally{t.close();}
});

test('300 dpi annotated layer QR restores both notes without altering the capture',async()=>{
 const {gunzipSync}=await import('node:zlib');
 const {readFileSync}=await import('node:fs');
 // Original 40 mm title-block crop from the annotated Rail clock PDF, sheet 2.
 const data=new Uint8ClampedArray(gunzipSync(readFileSync(new URL('./fixtures/rail-notes-300dpi.rgba.gz',import.meta.url))));
 const original=data.slice();
 const doc=scanPhoto({width:472,height:472,data});
 assert.deepEqual(doc.readOnly().annotations,[
  {block:null,point:{x:1053,y:9},text:'Rail sequence'},
  {block:'n2',point:{x:0,y:86},text:'Pulse delay'}
 ]);
 assert.deepEqual(doc.getEdges(),defaultRailClock().getEdges());
 assert.deepEqual(data,original);
 assert.throws(()=>scanPhoto({width:1200,height:60,data:new Uint8ClampedArray(1200*60*4)}),/QR not found/);
});
