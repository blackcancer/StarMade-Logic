/** @fileoverview Paper layout, title presets, native schedules and PDF file integrity. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {LogicDocument} from '../src/index.js';
import {appFixture} from './support/app-fixture.mjs';
import {drawingSheets,pdfFile} from '../web/drawing.js';

test('drawing preview follows project references and retains only explicit title defaults',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('drawing');assert($('drawing-layers').checked);$('drawing-layers').click();
  assert($('drawing-dialog').open);
  const preview=$('drawing-preview'),update=(id,value)=>{$(id).value=value;event(id,'input');};
  assert.equal(preview.querySelectorAll('[data-wire]').length,25);
  assert.equal($('drawing-title').value,'Rail clock');
  assert.match(preview.textContent,/1 \/ 2/);
  update('drawing-author','Loïc & <test>');update('drawing-number','EL-42');update('drawing-revision','B');
  update('drawing-paper','A3');update('drawing-orientation','landscape');assert.equal(preview.firstChild.getAttribute('viewBox'),'0 0 4200 2970');assert($('drawing-orientation').disabled);
  $('drawing-mono').click();
  assert.equal(preview.firstChild.getAttribute('viewBox'),'0 0 4200 2970');
  assert.equal(preview.querySelector('[data-wire]').getAttribute('stroke'),'rgb(35,35,35)');
  click('drawing-next');
  assert.match(preview.textContent,/Bill of materials/);assert.match(preview.textContent,/Rail Speed Controller/);assert.match(preview.textContent,/CLK2/);
  assert.match(preview.textContent,/Loïc & <test>/);assert(!preview.querySelector('test'));
  click('drawing-prev');$('drawing-links').click();
  assert.match(preview.textContent,/1 \/ 3/);
  click('drawing-defaults');click('drawing-close');click('drawing');
  assert.equal($('drawing-author').value,'Loïc & <test>');assert.equal($('drawing-number').value,'');
  assert($('drawing-orientation').disabled);assert.equal($('drawing-orientation').value,'landscape');
  assert.equal($('drawing-revision').value,'A');assert.equal($('drawing-paper').value,'A3');
  $('drawing-bom').click();$('drawing-links').click();assert($('drawing-next').disabled);
  let printed=false;
  window.print=()=>{printed=true;assert.equal(document.querySelectorAll('#drawing-print-root svg[data-sheet]').length,1);};
  click('drawing-print');assert(printed);assert(!document.getElementById('drawing-print-root'));
  assert($('undo').disabled);
 }finally{t.close();}
});

test('direct PDF writes one JPEG per page and byte-accurate PDF offsets',async()=>{
 const blob=pdfFile([new Uint8Array([255,216,1,255,217]),new Uint8Array([255,216,2,255,217])],297,210,2970,2100);
 const bytes=Buffer.from(await blob.arrayBuffer()),raw=bytes.toString('latin1');
 assert.equal(blob.type,'application/pdf');assert.match(raw,/^%PDF-1.4/);
 assert.equal(raw.match(/\/Subtype \/Image/g).length,2);assert.match(raw,/\/Count 2/);
 const offset=Number(raw.match(/startxref\s+(\d+)/)[1]);assert.equal(raw.slice(offset,offset+4),'xref');
 const lines=raw.slice(offset).split('\n');assert.equal(lines[1],'0 9');
 for(let i=1;i<=8;i++)assert(raw.slice(Number(lines[i+2].slice(0,10))).startsWith(i+' 0 obj'));
});

test('drawing pages preserve long component lists, duplicate links and external endpoints',async()=>{
 const t=await appFixture();
 try{
  const data=LogicDocument.create().addBlock({x:0,y:0,z:0},410).snapshot();
  for(let i=1;i<72;i++)data.blocks.push({...data.blocks[0],id:'b'+i,position:{x:i,y:0,z:0},label:'Ref'+i});
  data.connections.push({id:'group',target:{x:-2,y:0,z:0},controllers:Array.from({length:301},(_,i)=>({id:'wire'+i,position:{x:i,y:0,z:0}}))});
  const doc=new LogicDocument(data);
  const pages=drawingSheets(doc,{paper:'A4',orientation:'landscape',bom:true,links:true,title:'Big',number:'1',revision:'C',author:'A',date:'2026-12-13'});
  assert(pages.length>10);
  const text=pages.map(s=>s.textContent).join(' ');
  assert.match(text,/Ref71/);assert.match(text,/wire300/);assert.match(text,/External/);
  assert.match(text,/Detailed schematic is limited/);
  assert.equal(pages.flatMap(p=>[...p.querySelectorAll('[data-link-row]')]).length,301);
 }finally{t.close();}
});

test('PDF export handles persisted settings failures, rendering errors, cancellation and repeated opening',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('Storage disabled');}});
  click('drawing');click('drawing-defaults');assert.equal($('drawing-info').textContent,'Storage unavailable');
  $('drawing-title').value='W'.repeat(80);event('drawing-title','input');
  assert($('drawing-preview').querySelector('[textLength]'));
  const proto=window.HTMLCanvasElement.prototype;
  proto.getContext=()=>({drawImage:()=>{}});
  proto.toBlob=fn=>fn(new Blob(['jpeg']));
  window.Image=class{decode(){return Promise.reject(Error('broken'));}};
  await $('drawing-save').onclick();assert.match($('drawing-info').textContent,/failed/);
  window.Image=class{decode(){return Promise.resolve();}};
  const first=$('drawing-save').onclick();click('drawing-close');click('drawing');
  const second=$('drawing-save').onclick();event('drawing-dialog','cancel');
  await Promise.all([first,second]);assert.equal(t.downloads.length,0);
  await $('drawing-save').onclick();assert.equal(t.downloads[0].type,'application/pdf');
  assert.equal($('drawing-info').textContent,'PDF ready');event('drawing-dialog','cancel');
  assert(!$('drawing-controls').disabled);
  click('drawing-close');
  await t.open(LogicDocument.create());click('drawing');
  assert.equal($('drawing-info').textContent,'1 / 1');
 }finally{t.close();}
});

test('drawing rejects unsupported document size with a visible error',async()=>{
 const t=await appFixture();
 try{
  const {installDrawing}=await import('../web/drawing.js');
  const report=[];
  installDrawing({document:()=>null,source:()=>{throw Error('Too large');},report:e=>report.push(e)});
  t.click('drawing');assert.deepEqual(report,['Too large']);assert(!t.$('drawing-dialog').open);
 }finally{t.close();}
});

test('title block stays 180 mm wide against the lower right frame on each paper size',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('drawing');$('drawing-layers').click();
  const change=(key,value)=>{$('drawing-'+key).value=value;event('drawing-'+key,'input');};
  const form=$('drawing-preview');
  for(const [key,value] of Object.entries({owner:'Company',checked:'Designer',approved:'Supervisor',status:'Released',number:'ABC-001'}))change(key,value);
  for(const [size,orientation,x,y] of [['A4','portrait',200,2470],['A3','landscape',2300,2470],['A4','landscape',1070,1600]]){
   change('paper',size);change('orientation',orientation);
   const title=form.querySelector('[data-title-block]');
   assert.equal(title.getAttribute('transform'),'translate('+x+' '+y+')');
   assert.equal(title.querySelector('rect').getAttribute('width'),'1800');
   assert.equal(title.querySelector('rect').getAttribute('height'),'400');
   for(const label of ['Company','Designer','Supervisor','Released','ABC-001','Schematic','1 / 2','EN','NTS'])assert(title.textContent.includes(label),label);
   assert.equal(form.querySelector('[data-frame]').getAttribute('x'),'200');
  }
  click('drawing-next');assert.match(form.querySelector('[data-title-block]').textContent,/Bill of materials/);
  click('drawing-defaults');click('drawing-close');click('drawing');
  assert.equal($('drawing-owner').value,'Company');
  for(const key of ['checked','approved','number'])assert.equal($('drawing-'+key).value,'');
  assert.equal($('drawing-status').value,'Draft');
 }finally{t.close();}
});

test('all pages have a single frame with no corner extensions, centred 50 mm divisions and four centre marks',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('drawing');$('drawing-links').click();$('drawing-layers').click();
  for(const [size,orientation,cols,rows,first] of [['A4','portrait',4,6,550],['A3','landscape',8,6,600],['A4','landscape',6,4,485]]){
   $('drawing-paper').value=size;$('drawing-orientation').value=orientation;event('drawing-orientation','input');
   for(let i=0;i<3;i++){
    const page=$('drawing-preview');
    assert.equal(page.querySelectorAll('[data-zone-border] rect').length,0);
    assert.equal(page.querySelectorAll('[data-centre]').length,4);
    for(const [side,n] of [['top',cols],['bottom',cols],['left',rows],['right',rows]]){
     const marks=page.querySelectorAll('[data-side='+side+']');
     assert.equal(marks.length,n-1);
     if(side==='top'){
      assert.equal(Number(marks[0].getAttribute('x1')),first);
      assert.equal(Number(marks[1].getAttribute('x1')),first+500);
     }
    }
    if(i<2)click('drawing-next');
   }
  }
 }finally{t.close();}
});

test('ISO 5457 zone references use the A4 exception, the A3 perimeter and 10 mm centring extensions',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('drawing');$('drawing-layers').click();
  for(const [size,sides] of [['A4',[4,6,0,0]],['A3',[8,6,8,6]]]){
   $('drawing-paper').value=size;event('drawing-paper','input');
   assert.equal($('drawing-orientation').disabled,size==='A3');
   assert.equal($('drawing-orientation').value,size==='A4'?'portrait':'landscape');
   for(let i=0;i<2;i++){
    const page=$('drawing-preview');
    assert.deepEqual(['top','right','bottom','left'].map(s=>page.querySelectorAll('[data-zone='+s+']').length),sides);
    assert.equal(page.querySelector('[data-zone=right]').textContent,'A');
    assert.equal(page.querySelector('[data-zone=top]').textContent,'1');
    assert.equal(page.querySelector('[data-zone-border]').getAttribute('stroke-width'),'3.5');
    for(const mark of page.querySelectorAll('[data-centre]')){
     const v=k=>Number(mark.getAttribute(k));
     assert.equal(Math.hypot(v('x1')-v('x2'),v('y1')-v('y2')),150);
     assert.equal(v('stroke-width'),7);
    }
    if(!i)click('drawing-next');
   }
  }
 }finally{t.close();}
});

test('large standard sheets and custom portrait retain real dimensions and unambiguous zones',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('drawing');
  const change=(key,value)=>{$('drawing-'+key).value=value;event('drawing-'+key,'input');};
  const page=()=>$('drawing-preview').firstChild;
  for(const [format,w,h,x,y,last] of [['A2',594,420,12,8,'H'],['A1',841,594,16,12,'M']]){
   change('paper',format);
   assert($('drawing-orientation').disabled);
   assert.equal(page().getAttribute('width'),w+'mm');assert.equal(page().getAttribute('height'),h+'mm');
   assert.equal(page().querySelectorAll('[data-zone=top]').length,x);
   assert.equal(page().querySelectorAll('[data-zone=right]').length,y);
   assert.equal([...page().querySelectorAll('[data-zone=left]')].at(-1).textContent,last);
   assert.equal(page().querySelector('[data-title-block]').getAttribute('transform'),'translate('+(10*w-1900)+' '+(10*h-500)+')');
   assert.equal(page().querySelectorAll('[data-centre]').length,4);
   assert.equal(page().querySelectorAll('[data-zone-border] rect').length,0);
  }
  $('drawing-free').click();change('orientation','portrait');
  assert.equal(page().getAttribute('width'),'594mm');
  assert.equal([...page().querySelectorAll('[data-zone=left]')].map(n=>n.textContent).join(''),'ABCDEFGHJKLMNPQR');
  click('drawing-defaults');click('drawing-close');click('drawing');
  assert.equal(page().getAttribute('height'),'841mm');assert(!$('drawing-orientation').disabled);
  change('paper','A3');assert.equal(page().getAttribute('height'),'420mm');
  $('drawing-free').click();assert.equal(page().getAttribute('width'),'420mm');
  $('drawing-screen').click();assert.equal(page().querySelector('[data-wire]').getAttribute('stroke')[0],'#');
  $('drawing-mono').click();assert($('drawing-screen').disabled);
  click('drawing-svg');
  const xml=await t.downloads.at(-1).text();
  assert.match(xml,/data-project-qr/);assert.match(xml,/rgb\(35,35,35\)/);assert.doesNotMatch(xml,/<script/);
  assert.equal(t.downloads.at(-1).type,'image/svg+xml');
 }finally{t.close();}
});

test('dimensioned layers, isometric view and symbol key come from physical project data',async()=>{
 const t=await appFixture(),{$,click}=t;
 try{
  const d=LogicDocument.create().addBlock({x:-2,y:3,z:-5},407).addBlock({x:1,y:-1,z:0},410).addBlock({x:0,y:3,z:2},407);
  await t.open(d.connect('n1','n2'));click('drawing');$('drawing-bom').click();
  for(const k of ['iso','legend'])$('drawing-'+k).click();
  const page=()=>$('drawing-preview').firstChild;
  assert.equal($('drawing-info').textContent,'1 / 5');
  for(const [y,n] of [[-1,1],[3,2]]){
   click('drawing-next');
   assert.match(page().textContent,new RegExp('Layer Y = '+y));
   assert.equal(page().querySelectorAll('[data-physical]').length,n);
   assert.equal(page().querySelectorAll('[data-dimensions] path').length,5);
   assert.match(page().textContent,/X = 4/);assert.match(page().textContent,/Z = 8/);
  }
  click('drawing-next');assert.equal(page().querySelectorAll('[data-cube]').length,3);assert.match(page().textContent,/Y = 5/);
  click('drawing-next');assert.equal(page().querySelectorAll('[data-legend-type]').length,2);
  assert.match(page().textContent,/407/);assert.match(page().textContent,/410/);
  click('drawing-svg');assert.match(await t.downloads.at(-1).text(),/data-sheet="5"/);
  $('drawing-links').click();
  for(let i=0;i<5;i++)click('drawing-next');
  const row=page().querySelector('[data-link-row]');
  assert.match(row.textContent,/S3.*S2/);
  assert.match(page().textContent,/S = layer sheet number/);
  $('drawing-mono').click();assert($('drawing-prev').disabled);
  click('drawing-close');await t.open(LogicDocument.create());click('drawing');
  for(const k of ['iso','legend'])$('drawing-'+k).click();
  assert.equal($('drawing-info').textContent,'1 / 1');
 }finally{t.close();}
});

test('revision register is explicit, undoable and travels with the project and QR',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const {fromLink}=await import('../web/plan.js');
  const {simulationFingerprint}=await import('../src/index.js');
  const {extractSelection}=await import('../src/commands/CircuitEdits.js');
  const d=LogicDocument.create().addBlock({x:1,y:0,z:0},405);
  await t.open(d);click('drawing');$('drawing-layers').click();
  const change=(key,value)=>{$('drawing-'+key).value=value;event('drawing-'+key,'input');};
  const page=()=>$('drawing-preview').firstChild;
  assert($('drawing-history').disabled);
  click('drawing-issue');assert.match($('drawing-info').textContent,/description/);
  change('revision','B');change('number','EL-12');change('author','Ana');change('change','Wire <A>');click('drawing-issue');
  assert.equal($('drawing-change').value,'');
  assert(!$('drawing-history').disabled);assert($('drawing-history').checked);
  const restored=fromLink(page().querySelector('[data-project-qr]').getAttribute('href'));
  const r=restored.readOnly().revisions[0];assert.equal(r.summary,'Wire <A>');assert.equal(r.revision,'B');
  assert.equal(simulationFingerprint(restored),simulationFingerprint(d));
  assert.equal(extractSelection(restored,['n1']).document.readOnly().revisions,undefined);
  change('change','Updated');click('drawing-issue');assert.match($('drawing-info').textContent,/already/);
  change('revision','C');click('drawing-issue');
  click('drawing-next');assert.match(page().textContent,/Bill of materials/);click('drawing-next');assert.match(page().textContent,/Revision history/);
  assert.match(page().textContent,/Wire <A>/);assert(!page().querySelector('A'));assert.match(page().textContent,/Updated/);
  click('drawing-close');click('drawing');
  assert.equal($('drawing-revision').value,'C');assert.equal($('drawing-number').value,'EL-12');
  click('drawing-close');click('undo');
  const saved=await t.project();assert.equal(saved.revisions.length,1);
  assert.throws(()=>new LogicDocument({...saved,revisions:[r,r]}),/already/);
  for(const date of ['','2026-99-99','2026-02-31'])assert.throws(()=>new LogicDocument({...saved,revisions:[{...r,date}]}),/date/);
  assert.throws(()=>new LogicDocument({...saved,revisions:[{...r,revision:' '}]}),/revision/);
  click('undo');assert.equal((await t.project()).revisions,undefined);
 }finally{t.close();}
});

test('drawing appendices capture generated history and only completed matching scenarios',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  click('drawing');assert($('drawing-results').disabled);$('drawing-layers').click();
  $('drawing-report').click();click('drawing-next');click('drawing-next');
  const page=()=>$('drawing-preview').firstChild;
  assert.match(page().textContent,/Simulation/);assert.match(page().textContent,/rail-contact/);
  assert.match(page().textContent,/64/);assert.match(page().textContent,/cycle/);
  click('drawing-close');
  const d=LogicDocument.create().addBlock({x:1,y:0,z:0},405);
  await t.open(d);click('scenarios');$('scenario-mode').value='check';event('scenario-mode','change');
  click('scenario-add');click('scenario-run');await t.flush();click('scenario-close');
  click('drawing');assert(!$('drawing-results').disabled);$('drawing-layers').click();
  $('drawing-results').click();click('drawing-next');click('drawing-next');
  assert.match(page().textContent,/Scenario results/);assert.match(page().textContent,/fail/);assert.match(page().textContent,/check-1/);
  assert.match(page().textContent,/true/);assert.match(page().textContent,/false/);
  click('drawing-close');click('scenarios');click('scenario-close');click('drawing');assert(!$('drawing-results').disabled);
  click('drawing-close');click('remove');click('drawing');assert($('drawing-results').disabled);
  click('drawing-close');click('undo');click('drawing');assert(!$('drawing-results').disabled);
  click('drawing-close');click('scenarios');event('scenario-name','input');click('scenario-close');click('drawing');assert($('drawing-results').disabled);
 }finally{t.close();}
});
test('bounded forecasts, text, diagnostics and blocked checks print without fabricated outcomes',async()=>{
 const t=await appFixture();try{
  const d=LogicDocument.create().addBlock({x:1,y:0,z:0},405).addBlock({x:2,y:0,z:0},479);
  const a={id:'long',status:'fail',at:10,blockId:'n2',expected:{text:'A',active:true},actual:{text:'<end>',active:false}};
  const campaign=[{name:'Invalid',error:'Bad input'},{name:'Batch',status:'blocked',blockedReason:'Stopped',
   assertions:[a,{...a,id:'skip',actual:null,status:'blocked'}],invariants:[{id:'one',status:'blocked',blockIds:['n1','n2']}]}];
  const forecast={cycle:{status:'cycle',reason:'OK',steps:3,timeUnit:'server-tick',periodTicks:12,periodSteps:2,transientSteps:1},
   trace:[{event:1,blockId:'n1',after:{active:false}},{event:2,blockId:'n1',after:{active:true}},{event:3,blockId:'n2',after:{active:false}}],
   analysis:{diagnostics:[{severity:'warning',code:'W',message:'test'.repeat(600)+'tail'}]}};
  const options={paper:'A4',orientation:'landscape',report:true,results:true,forecast,campaign,overrides:[['n1',{active:false}],['n2',{text:'<literal>'}]]};
  const sheets=drawingSheets(d,options);
  const all=sheets.map(s=>s.textContent).join('');
  assert(sheets.length>4);
  for(const v of ['12 ticks','<literal>','tail','Bad input','Stopped','unavailable','mutually exclusive','<end>','"active":false','2 events'])assert(all.includes(v),v);
  assert(!sheets.some(s=>s.querySelector('literal')));
  forecast.cycle.status='stable';assert(!drawingSheets(d,options)[1].textContent.includes('Period'));
 }finally{t.close();}
});
