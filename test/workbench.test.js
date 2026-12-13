/** @fileoverview Real editor event handlers: persistence, selection, keyboard and authoring commands. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';
import {LogicDocument,writeProject} from '../src/index.js';
function small(){let doc=LogicDocument.create('Test circuit');for(let i=0;i<3;i++)doc=doc.addBlock({x:i*2,y:0,z:0},i===2?479:405);return doc.connect('n1','n2');}
const submit=(t,id)=>t.event(id,'submit');
const menu=(t,label)=>{const button=[...t.$('native-context-menu').querySelectorAll('button')].find(v=>v.textContent===label);assert(button,label);button.click();};
test('workbench edits, undo/redo, references and project round-trips use initial authoring state',async()=>{
 const t=await appFixture();try{
  assert.equal(t.$('block-count').textContent,'22');await t.open(small());assert.equal(t.$('block-count').textContent,'3');
  t.$('search').value='n1';t.event('search','input');assert.equal(t.$('block-list').children.length,1);t.$('search').value='';t.event('search','input');
  t.click('select-all');assert.equal(t.$('selection-count').textContent,'3 selected');t.click('clear-selection');assert.equal(t.$('selection-count').textContent,'0 selected');
  t.event(t.$('block-list').children[0],'click');t.event(t.$('block-list').children[1],'click',{ctrlKey:true});t.event(t.$('block-list').children[1],'click',{shiftKey:true});
  t.key('F2');const fields=t.$('properties').elements;t.$('inspector-reference').value='MAIN_SW';t.key('Enter',{},t.$('inspector-reference'));await t.flush();assert.equal((await t.project()).blocks[0].label,'MAIN_SW');
  t.key('z',{ctrlKey:true});assert.equal((await t.project()).blocks[0].label,'');t.key('z',{ctrlKey:true,shiftKey:true});assert.equal((await t.project()).blocks[0].label,'MAIN_SW');t.key('z',{ctrlKey:true});t.key('y',{ctrlKey:true});
  t.event(t.$('block-list').children[2],'click');fields.namedItem('hasText').checked=true;fields.namedItem('initial').value='<raw>';submit(t,'properties');await t.flush();assert((await t.project()).texts.some(v=>v.initial==='<raw>'));fields.namedItem('hasText').checked=false;submit(t,'properties');await t.flush();assert.equal((await t.project()).texts.length,0);fields.namedItem('hasText').checked=true;submit(t,'properties');await t.flush();
  t.click('duplicate-selection');submit(t,'duplicate-form');await t.flush();assert.equal(t.$('block-count').textContent,'4');const copied=(await t.project()).blocks.at(-1);assert.equal(copied.label,'');
  t.click('undo');t.click('redo');t.event(t.$('block-list').lastElementChild,'click');t.click('remove');assert.equal(t.$('block-count').textContent,'3');
  t.click('project-settings');const pf=t.$('project-form').elements;pf.namedItem('projectName').value='Renamed';submit(t,'project-form');await t.flush();assert.equal(t.$('project-name').textContent,'Renamed');
  t.confirm(false);t.click('new');assert.equal(t.$('block-count').textContent,'3');t.confirm(true);t.click('new');assert.equal(t.$('block-count').textContent,'0');
  t.click('add');assert(t.$('add-dialog').open);t.$('add-palette').querySelector('button').click();await t.flush();assert.equal(t.$('block-count').textContent,'1');
  t.click('add');t.click('close-add');t.$('custom-type').value='479';submit(t,'add-custom');await t.flush();assert.equal(t.$('block-count').textContent,'2');
  t.click('select-all');t.confirm(false);t.click('remove');assert.equal(t.$('block-count').textContent,'2');t.confirm(true);t.key('Delete');assert.equal(t.$('block-count').textContent,'0');
  t.click('demo');assert(Number(t.$('block-count').textContent)>0);t.click('project-settings');t.click('close-project');t.click('duplicate-selection');t.click('close-duplicate');
 }finally{t.close();}
});
test('schematic wiring, context menus, dragging, zoom and signal views stay synchronized',async()=>{
 const t=await appFixture();try{
  await t.open(small());let wire=t.$('diagram').querySelector('[data-wire]');assert(wire);
  t.event(wire,'pointerover');assert(t.$('diagram').classList.contains('following-wire'));t.event(wire,'pointerout',{relatedTarget:wire});assert(t.$('diagram').classList.contains('following-wire'));t.event(wire,'pointerout',{relatedTarget:null});assert(!t.$('diagram').classList.contains('following-wire'));t.event('diagram','pointerleave');
  t.event(wire,'contextmenu',{clientX:30,clientY:30});menu(t,'Inspect target');assert.equal(t.$('inspector-reference').value,'SW2');
  wire=t.$('diagram').querySelector('[data-wire]');t.event(wire,'contextmenu',{});menu(t,'Disconnect link');await t.flush();assert.equal(t.$('diagram').querySelectorAll('[data-wire]').length,0);t.click('undo');
  let block=t.$('diagram').querySelector('[data-block-id="n1"]');t.event(block,'contextmenu',{});for(const key of ['ArrowDown','ArrowUp','Home','End','x'])t.key(key,{},t.$('native-context-menu'));menu(t,'Rename reference…');assert.equal(document.activeElement.id,'inspector-reference');
  document.activeElement.blur();t.key('c');t.event(t.$('diagram').querySelector('[data-block-id="n3"]'),'pointerdown',{button:0,pointerId:1});await t.flush();assert.equal(t.$('diagram').querySelectorAll('[data-wire]').length,2);
  t.event(t.$('diagram').querySelector('[data-block-id="n1"]'),'contextmenu',{});menu(t,'Disconnect from block');t.event(t.$('diagram').querySelector('[data-block-id="n3"]'),'pointerdown',{button:0,pointerId:1});await t.flush();assert.equal(t.$('diagram').querySelectorAll('[data-wire]').length,1);
  t.click('zoom-in');t.click('zoom-out');t.click('fit');t.event('diagram','wheel',{deltaY:1});t.event('diagram','wheel',{deltaY:-1});t.click('toggle-panels');
  block=t.$('diagram').querySelector('[data-block-id="n1"]');t.event(block,'pointerdown',{button:0,pointerId:1,clientX:0,clientY:0});t.event('diagram','pointermove',{pointerId:1,clientX:20,clientY:30});t.event('diagram','pointerup',{pointerId:1});await t.flush();assert.deepEqual((await t.project()).blocks[0].layout,{x:20,y:30});
  t.event('diagram','pointerdown',{button:0,pointerId:2,clientX:0,clientY:0});t.event('diagram','pointermove',{pointerId:2,clientX:10,clientY:10});t.event('diagram','pointerup',{pointerId:2});
  await t.view('layer');t.event('layer-select','change');t.click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/Physical layer 0/);
  await t.view('timeline');t.key('ArrowRight');await t.flush();t.key('ArrowLeft');t.key(' ');await t.flush();t.key(' ');t.click('sim-pause');t.click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/data-timeline/);
  await t.view('schematic');t.click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/data-schematic/);
  for(const id of ['blocks-csv','links-csv','build-dossier']){t.click(id);await t.flush();assert(t.downloads.at(-1).size>0);}
 }finally{t.close();}
});
test('native authoring callbacks, palette and keyboard conventions use shared history',async()=>{
 const t=await appFixture({offline:false});try{
  await t.open(small());await t.view('native');assert(t.native);assert.equal(t.native.onInspectPlacement({x:1,y:0,z:0}).valid,true);assert.equal(t.native.onInspectPlacement({x:0,y:0,z:0}).valid,false);
  t.native.onSelect('n2',{toggle:true});t.native.onSelect(null);t.native.onHover('pointed block');assert.equal(t.$('tool-hint').textContent,'pointed block');
  t.click('native-palette-toggle');t.click('native-inspector-toggle');t.click('native-expand');assert(document.body.classList.contains('native-expanded'));t.key('p');t.key('i');t.key('Enter',{altKey:true});assert(!document.body.classList.contains('native-expanded'));
  t.click('add');t.click('held-block');for(const button of document.querySelectorAll('[data-category],[data-library]'))button.click();t.$('palette-search').value='no results';t.event('palette-search','input');assert.equal(t.$('palette-count').textContent,'0');t.$('palette-search').value='';t.event('palette-search','input');t.click('palette-more');
  document.querySelector('[data-category="logic"]').click();document.querySelector('[data-component-type="405"]').click();assert.equal(document.querySelector('.construction-tools').dataset.mode,'place');
  t.native.onAction({mode:'place',type:405,orientation:0,position:{x:1,y:0,z:0}});await t.flush();assert.equal(t.$('block-count').textContent,'4');
  t.native.onAction({mode:'place',type:405,orientation:0,position:{x:1,y:0,z:0}});await t.flush();assert(t.$('message').classList.contains('error'));
  t.key('r');t.key('r',{shiftKey:true});t.click('rotate-brush');t.$('brush-orientation').value='';t.event('brush-orientation','change');await t.flush();assert.match(t.$('message').textContent,/Orientation/);t.$('work-layer').value='2';t.event('work-layer','change');
  t.native.onAction({mode:'sample',blockId:'n1'});t.native.onAction({mode:'cancel'});t.native.onAction({mode:'place'});t.native.onAction({mode:'select',blockId:'n1'});t.native.onAction({mode:'select'});
  t.native.onAction({mode:'context',blockId:'n1'});menu(t,'Use block as brush');t.key('Escape');
  for(const label of ['Select block','Inspect block','Focus camera on block','Rename reference…']){t.native.onAction({mode:'context',blockId:'n1',clientX:100,clientY:100});menu(t,label);document.activeElement.blur();}
  t.key('c');t.native.onAction({mode:'connect',blockId:'n3'});await t.flush();assert.equal((await t.project()).connections.reduce((n,g)=>n+g.controllers.length,0),2);
  t.key('Escape');t.click('zoom-in');t.click('zoom-out');t.click('fit');t.key('f');t.click('svg');await t.flush();assert.equal(await t.downloads.at(-1).text(),'PNG');
  t.key('d',{ctrlKey:true});t.click('close-duplicate');t.key('a',{ctrlKey:true});t.key('Backspace');assert.equal(t.$('block-count').textContent,'0');
  await t.view('schematic');t.native.onAction({mode:'place'});assert.equal(t.$('block-count').textContent,'0');
 }finally{t.close();}
});
test('menus, help and tooltip accessibility respond to keyboard and pointer dismissal',async()=>{
 const t=await appFixture();try{
  for(const command of document.querySelectorAll('.command-menu')){command.querySelector('summary').click();for(const key of ['Home','End','ArrowDown','ArrowUp','x'])t.key(key,{},command);t.key('Escape');assert.equal(command.open,false);}
  t.click('show-help');assert(t.$('help-dialog').open);t.key('Delete');assert.equal(t.$('block-count').textContent,'22');t.click('close-help');t.key('F1');assert(t.$('help-dialog').open);t.click('close-help');t.key('?');t.click('close-help');
  t.$('save-project').setAttribute('aria-describedby','existing');t.$('save-project').focus();await new Promise(r=>setTimeout(r,5));assert.match(t.$('save-project').getAttribute('aria-describedby'),/existing workbench-tooltip/);t.event(document.body,'pointerdown');assert.equal(t.$('save-project').getAttribute('aria-describedby'),'existing');
  t.event(t.$('sim-prev'),'pointerover');await new Promise(r=>setTimeout(r,360));assert.match(t.$('workbench-tooltip').textContent,/first recorded step/);t.event(t.$('sim-prev'),'pointerout',{relatedTarget:null});assert(t.$('workbench-tooltip').classList.contains('hidden'));
  t.event('diagram','contextmenu',{});t.key('Escape');assert(t.$('native-context-menu').classList.contains('hidden'));t.key('ContextMenu',{},t.$('diagram'));assert(!t.$('native-context-menu').classList.contains('hidden'));t.event(document.body,'pointerdown');t.event(window,'resize');
 }finally{t.close();}
});
test('imports reject oversized, malformed and stale files; saves preserve dirty-state decisions',async()=>{
 const t=await appFixture({offline:false});try{
  await t.open(small());
  const files=(id,value)=>{Object.defineProperty(t.$(id),'files',{configurable:true,value});t.event(id,'change');};
  files('project-file',[]);files('template-file',[]);
  for(const id of ['project-file','template-file']){files(id,[{size:67108865}]);await t.flush();assert.match(t.$('message').textContent,/64 MiB/);}
  files('project-file',[{size:1,text:async()=>'{'}]);await t.flush();assert(t.$('message').classList.contains('error'));
  let resolve;files('project-file',[{size:1,text:()=>new Promise(r=>{resolve=r;})}]);t.click('new');resolve(writeProject(small()));await t.flush();assert.equal(t.$('block-count').textContent,'0');assert.match(t.$('message').textContent,/changed during import/);
  await t.open(small());let saved,closed=false;window.showSaveFilePicker=async()=>({createWritable:async()=>({write:async value=>{saved=value;},close:async()=>{closed=true;}})});t.key('s',{ctrlKey:true});await t.flush();assert.equal(JSON.parse(saved).blocks.length,3);assert(closed);assert.equal(t.$('dirty').textContent,'');
  window.showSaveFilePicker=async()=>{throw Object.assign(new Error('cancel'),{name:'AbortError'});};t.click('save-project');await t.flush();assert(!t.errors.some(v=>v[0]?.message==='cancel'));
  window.showSaveFilePicker=async()=>{throw new Error('disk unavailable');};t.click('save-project');await t.flush();assert.match(t.$('message').textContent,/disk unavailable/);delete window.showSaveFilePicker;
  globalThis.fetch=async()=>({ok:false,json:async()=>({message:'template rejected'})});files('template-file',[{size:1,name:'bad.smtpl',arrayBuffer:async()=>new ArrayBuffer(0)}]);await t.flush();assert.match(t.$('message').textContent,/template rejected/);t.click('save-template');await t.flush();assert.match(t.$('message').textContent,/template rejected/);
  globalThis.fetch=async url=>({ok:true,json:async()=>small().snapshot(),blob:async()=>new Blob(['template'])});files('template-file',[{size:1,name:'valid.smtpl',arrayBuffer:async()=>new ArrayBuffer(0)}]);await t.flush();assert.equal(t.$('block-count').textContent,'3');t.click('save-template');await t.flush();assert.equal(await t.downloads.at(-1).text(),'template');
 }finally{t.close();}
});
function sized(count){const data=small().snapshot(),prototype=data.blocks[0];data.blocks=Array.from({length:count},(_,i)=>({...prototype,id:'n'+(i+1),position:{x:i,y:0,z:0},layout:{x:(i%8)*160,y:Math.floor(i/8)*120}}));data.bounds.max.x=count+4;data.connections=[];data.nextId=10000;return data;}
test('large imported projects show bounded lists and preserve external records in diagnostics',async()=>{
 const t=await appFixture();try{
  const data=sized(501);data.texts=Array.from({length:101},(_,i)=>({position:{x:1000+i,y:0,z:0},initial:'orphan'}));data.connections=[{id:'g1',target:{x:0,y:0,z:0},controllers:Array.from({length:301},(_,i)=>({id:'e'+i,position:{x:i+1,y:0,z:0}}))},{id:'g2',target:{x:2000,y:0,z:0},controllers:[{id:'external-out',position:{x:0,y:0,z:0}}]},{id:'g3',target:{x:0,y:0,z:0},controllers:[{id:'external-in',position:{x:2001,y:0,z:0}}]}];
  await t.open(new LogicDocument(data));assert.match(t.$('list-info').textContent,/First 500 of 501/);assert.match(t.$('edge-list').textContent,/First 200/);assert.match(t.$('diagnostics').textContent,/additional findings/);
  const short=small().snapshot();short.connections=data.connections.slice(1);await t.open(new LogicDocument(short));assert.match(t.$('edge-list').textContent,/EXTERNAL/);t.click('clear-selection');t.event('duplicate-selection','click');assert.equal(t.$('duplicate-dialog').open,false);
 }finally{t.close();}
});
test('schematic worker handles cancellation, errors, current playback and cached export',async()=>{
 const t=await appFixture();const Original=globalThis.Worker;
 try{
  const previous=t.workers.filter(worker=>worker.url.includes('schematic')).at(-1);
  await t.open(new LogicDocument(sized(40)));assert.equal(t.$('diagram').querySelectorAll('[data-block-id]').length,40);
  assert.equal(t.workers.filter(worker=>worker.url.includes('schematic')).at(-1),previous,'Completed route workers retain their geometry cache');
  previous.hold=true;
  globalThis.Worker=class extends Original{constructor(url,...args){super(url,...args);if(url.includes('schematic'))this.hold=true;}};
  await t.open(new LogicDocument(sized(41)));let w=t.workers.filter(worker=>worker.url.includes('schematic')).at(-1);assert.equal(t.$('diagram').getAttribute('aria-busy'),'true');
  await t.view('layer');w.onmessage({data:{svg:'obsolete'}});assert(!t.$('diagram').textContent.includes('obsolete'));
  await t.view('schematic');w=t.workers.filter(worker=>worker.url.includes('schematic')).at(-1);w.onmessage({data:{error:'routing failed'}});assert.equal(t.$('diagram').textContent,'routing failed');
  await t.view('layer');await t.view('schematic');w=t.workers.filter(worker=>worker.url.includes('schematic')).at(-1);let prevented=false;w.onerror({preventDefault(){prevented=true;}});assert(prevented);assert.match(t.$('diagram').textContent,/Unable to prepare/);
  globalThis.Worker=Original;await t.view('layer');await t.view('schematic');assert.equal(t.$('diagram').getAttribute('aria-busy'),null);assert.equal(t.$('diagram').querySelectorAll('[data-block-id]').length,41);
  const count=t.workers.filter(worker=>worker.url.includes('schematic')).length;await t.view('layer');await t.view('schematic');assert.equal(t.workers.filter(worker=>worker.url.includes('schematic')).length,count);t.click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/data-schematic/);
  await t.open(small());t.click('sim-reset');await t.flush();t.click('sim-toggle');await t.flush();t.click('sim-step');await t.flush();t.$('search').value='n1';t.event('search','input');assert.equal(t.$('block-list').children.length,1);
  await t.view('layer');await t.view('timeline');assert(t.$('diagram').querySelector('[data-current-step]'));await t.view('native');assert.equal(t.$('view-scope').textContent,'Playback');await t.view('schematic');
 }finally{globalThis.Worker=Original;t.close();}
});
test('native catalogue updates retain real identities, texture errors and brush validation',async()=>{
 const t=await appFixture({offline:false});try{
  await t.open(small());await t.view('native');
  const entries=[{id:405,name:'Activation',iconIndex:0,blockStyle:0,logicBlock:true},{id:479,name:'Display',iconIndex:1,blockStyle:0},{id:2,name:'Unsupported',iconIndex:null,blockStyle:9},{id:700,name:'Generic',iconIndex:null,blockStyle:0}];
  t.native.onCatalogue({entries,sheets:[],warnings:['unavailable'],layerAppearance:()=>({name:'Native',image:null})});assert.match(t.$('message').textContent,/textures are unavailable/);assert.match(t.$('palette-count').textContent,/\d+/);
  t.native.onAction({mode:'sample',blockId:'n1'});t.key('r');t.native.onCatalogue({entries:entries.map(e=>e.id===405?{...e,blockStyle:99}:e),sheets:[]});t.key('r');
  t.native.onAction({mode:'sample',blockId:'n1'});await t.flush();assert.match(t.$('message').textContent,/outside the current renderer profile/i);
  t.native.onCatalogue({entries:entries.filter(e=>e.id!==405),sheets:[]});t.native.onAction({mode:'sample',blockId:'n1'});await t.flush();assert.match(t.$('message').textContent,/not in the loaded/);
  t.native.onCatalogue({entries,sheets:[]});t.native.onAction({mode:'cancel'});await t.view('schematic');
  document.querySelector('[data-library="palette"]').click();document.querySelector('[data-component-type="405"]').click();await t.flush();assert(document.body.classList.contains('native-active'));
  t.click('native-expand');t.key('F2');assert(document.body.classList.contains('native-inspector-open'));document.activeElement.blur();
  await t.view('layer');t.native.onCatalogue({entries,sheets:[],layerAppearance:()=>{throw new Error('texture failed');}});assert.equal(t.$('diagram').textContent,'texture failed');t.native.onCatalogue({entries:[],sheets:[]});
  await t.view('native');document.querySelector('[data-component-type="405"]').click();t.engine.setTool=()=>{throw new Error('renderer tool failed');};t.native.onAction({mode:'sample',blockId:'n1'});await t.flush();assert.match(t.$('message').textContent,/renderer tool failed/);
 }finally{t.close();}
});
test('ports, modifier selection and cancelled drags follow keyboard and pointer conventions',async()=>{
 const t=await appFixture();try{
  await t.open(small());const block=id=>t.$('diagram').querySelector(`[data-block-id="${id}"]`),port=(id,kind)=>block(id).querySelector(`[data-port="${kind}"]`);
  t.event(port('n2','input'),'pointerdown',{button:0});assert.match(t.$('message').textContent,/Choose an output/);t.event(port('n1','output'),'pointerdown',{button:0});t.key('Enter',{},port('n3','input'));await t.flush();assert.equal(t.$('diagram').querySelectorAll('[data-wire]').length,2);
  t.key('c',{shiftKey:true});t.event(port('n1','output'),'pointerdown',{button:0});t.event(port('n3','input'),'pointerdown',{button:0});await t.flush();assert.equal(t.$('diagram').querySelectorAll('[data-wire]').length,1);
  t.key('c',{shiftKey:true});t.event(port('n1','output'),'pointerdown',{button:0});t.key(' ',{},block('n3'));await t.flush();assert.match(t.$('message').textContent,/No directed connection/);t.key('Escape');
  t.key('Enter',{},block('n1'));t.event(block('n1'),'pointerdown',{button:0,ctrlKey:true});assert.equal(t.$('selection-count').textContent,'0 selected');t.key('Enter',{},block('n1'));
  t.event(block('n2'),'pointerdown',{button:0,shiftKey:true});t.event(block('n1'),'pointerdown',{button:0,pointerId:1,clientX:0,clientY:0});t.event('diagram','pointermove',{pointerId:1,clientX:0,clientY:20});t.event('diagram','pointerup',{pointerId:1});await t.flush();assert.equal((await t.project()).blocks[0].layout.y,20);
  for(const kind of ['pointercancel','lostpointercapture']){t.event(block('n1'),'pointerdown',{button:0,pointerId:1,clientX:0,clientY:0});t.event('diagram',kind);}
  let svg=t.$('diagram').querySelector('svg'),matrix=svg.getScreenCTM;svg.getScreenCTM=()=>null;t.event(block('n1'),'pointerdown',{button:0});svg.getScreenCTM=matrix;
  t.event(block('n1'),'pointerdown',{button:0,pointerId:1,clientX:0,clientY:0});svg.getScreenCTM=()=>null;t.event('diagram','pointermove',{pointerId:1});t.event('diagram','pointerup',{pointerId:1});svg.getScreenCTM=matrix;
  t.key('F10',{shiftKey:true},block('n1'));menu(t,'Duplicate selection…');assert(t.$('duplicate-dialog').open);t.click('close-duplicate');t.event(block('n1'),'contextmenu',{});menu(t,'Delete 2 selected blocks');await t.flush();assert.equal(t.$('block-count').textContent,'1');
  t.key('Enter',{},block('n3'));t.key('c');t.event(block('n3'),'contextmenu',{});menu(t,'Cancel current action');t.key('c');t.click('remove');assert.equal(t.$('block-count').textContent,'0');
  await t.open(small());await t.view('layer');t.event(block('n1'),'pointerdown',{button:0});t.key('x',{},t.$('block-list').firstElementChild);
  t.click('new');t.$('custom-type').value='405';submit(t,'add-custom');await t.flush();t.click('project-settings');assert.equal(t.$('project-form').querySelector('input[type=number]'),null);submit(t,'project-form');await t.flush();submit(t,'add-custom');await t.flush();assert.equal(t.$('block-count').textContent,'2');
 }finally{t.close();}
});
test('packaged browser decoder imports and exports the real native template format',async()=>{
 const {loadDecoder}=await import('../scripts/load-decoder.mjs'),{readFile}=await import('node:fs/promises');
 const t=await appFixture({decoder:await loadDecoder()});try{
  const data=await readFile(new URL('./fixtures/arkahys-10hz-clock.smtpl',import.meta.url));
  Object.defineProperty(t.$('template-file'),'files',{configurable:true,value:[{size:data.length,name:'clock.smtpl',arrayBuffer:async()=>data}]});t.event('template-file','change');await t.flush();assert.equal(t.$('block-count').textContent,'22');t.click('save-template');await t.flush();assert(t.downloads.at(-1).size>0);assert.match(t.$('message').textContent,/Native SMTPL v5/);
  let resolve;Object.defineProperty(t.$('template-file'),'files',{configurable:true,value:[{size:1,name:'clock.smtpl',arrayBuffer:()=>new Promise(r=>{resolve=r;})}]});t.event('template-file','change');t.click('new');resolve(data);await t.flush();assert.equal(t.$('block-count').textContent,'0');assert.match(t.$('message').textContent,/changed during import/);
 }finally{t.close();}
});
test('unavailable decoder, reference conflicts and tooltip edges stay explicit',async()=>{
 for(const status of [{decoder:false,message:'missing'},{decoder:true,native3D:false}]){
  const t=await appFixture({offline:false,status});try{assert.equal(t.$('save-template').disabled,!status.decoder);if(!status.decoder)assert.match(t.$('sdk-status').textContent,/unavailable/);}finally{t.close();}
 }
 const t=await appFixture();try{
  await t.open(small());const label=t.$('inspector-reference');label.value='SW2';t.event(label,'change');await t.flush();assert.match(t.$('message').textContent,/already used/);
  t.key('Delete',{},label);assert.equal(t.$('block-count').textContent,'3');
  const command=document.querySelector('.command-menu');command.querySelector('summary').focus();t.key('ArrowUp',{},command);assert.equal(document.activeElement,command.querySelector('button:last-of-type'));t.key('Escape');
  globalThis.innerHeight=1;t.$('save-project').focus();await new Promise(r=>setTimeout(r,3));assert.equal(t.$('workbench-tooltip').style.top,'8px');
  const anchor=document.createElement('button');anchor.dataset.tooltip='Temporary';document.body.append(anchor);t.event(anchor,'pointerover');anchor.remove();await new Promise(r=>setTimeout(r,360));assert(t.$('workbench-tooltip').classList.contains('hidden'));
  t.event('native-context-menu','keydown',{key:'ArrowDown'});
  t.key('c');t.click('remove');t.event(t.$('diagram').querySelector('[data-block-id="n2"]'),'pointerdown',{button:0});assert.match(t.$('tool-hint').textContent,/Source SW2/);t.key('Escape');
 }finally{t.close();}
});
test('axis nudges, empty timeline export and Space play/pause obey current view state',async()=>{
 const t=await appFixture({offline:false});try{
  await t.open(small());await t.view('layer');const nudge=document.querySelector('[data-nudge="z:1"]');assert(nudge);nudge.click();await t.flush();assert.equal((await t.project()).blocks[0].position.z,1);
  await t.view('timeline');t.click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/data-timeline/);
  await t.open(small());t.click('sim-reset');await t.flush();t.click('sim-toggle');await t.flush();t.key(' ');await t.flush();assert.equal(t.$('sim-pause').disabled,false);t.key(' ');assert.equal(t.$('sim-pause').disabled,true);
  await t.view('native');document.querySelector('[data-component-type="405"]').click();assert.equal(document.querySelector('.construction-tools').dataset.mode,'place');await t.view('native');assert.equal(document.querySelector('.construction-tools').dataset.mode,'place');await t.view('layer');assert.equal(document.querySelector('.construction-tools').dataset.mode,'select');
 }finally{t.close();}
});
test('focus leaves menus normally and playback shortcuts work across views without stealing controls',async()=>{
 const t=await appFixture();try{
  t.event('diagram','contextmenu',{clientX:30,clientY:30});const menu=t.$('native-context-menu');assert(!menu.classList.contains('hidden'));
  const buttons=menu.querySelectorAll('button');buttons[1].focus();assert(!menu.classList.contains('hidden'));
  t.$('toggle-panels').focus();assert(menu.classList.contains('hidden'));
  const file=t.$('file-menu');file.open=true;file.querySelector('button').focus();assert(file.open);t.$('fit').focus();assert(!file.open);
  for(const view of ['schematic','layer','timeline','native']){
   await t.view(view);let runs=0;const listener=()=>runs++;t.$('sim-run').addEventListener('click',listener);
   const event=t.key(' ',{},t.$('toggle-panels'));assert.equal(event.defaultPrevented,false);assert.equal(runs,0);
   t.key(' ',{},t.$('diagram'));await t.flush();assert.equal(runs,1);t.click('sim-pause');t.$('sim-run').removeEventListener('click',listener);
  }
  t.event('diagram','contextmenu',{});assert.equal(menu.querySelector('[data-shortcut="Ctrl+A"]').textContent,'Select all blocks');t.key('Escape');
  t.$('view-menu').open=true;document.querySelector('[data-panel-show="inspector"]').click();assert(!t.$('view-menu').open);
 }finally{t.close();}
});
test('icon controls keep accessible names and the inspector opens fields only when editing',async()=>{
 const t=await appFixture();try{
  for(const id of ['sim-run','sim-pause','sim-prev','sim-step','fit','toggle-panels','undo','redo','native-expand']){
   assert(t.$(id).querySelector('svg'),id+' uses a vector icon');assert(t.$(id).getAttribute('aria-label'),id+' has an accessible name');
  }
  await t.open(small());assert.equal(t.$('inspector-reference').value,'SW1');assert.equal(t.$('inspector-edit'),null);
  t.key('F2');assert.equal(document.activeElement.id,'inspector-reference');document.activeElement.blur();
  t.click('sim-toggle');await t.flush();assert.equal((await t.project()).blocks[0].active,false,'runtime input never rewrites initial project state');assert.equal(t.$('sim-toggle').getAttribute('aria-pressed'),'true');
  t.click('sim-toggle');await t.flush();assert.equal((await t.project()).blocks[0].active,false);
  t.click('clear-selection');assert(t.$('inspector-reference').disabled);assert(t.$('sim-toggle').disabled);assert.equal(t.$('inspector-reference').value,'');
 }finally{t.close();}
});
test('schematic, layer and native edits expose and enforce their coordinate context',async()=>{
 const t=await appFixture({offline:false});try{
  let doc=small().addBlock({x:0,y:2,z:0},405);await t.open(doc);const fields=t.$('properties').elements;
  assert(t.$('physical-position').hidden);assert(fields.namedItem('orientation').closest('label').hidden);
  fields.namedItem('x').value='5';fields.namedItem('y').value='5';fields.namedItem('z').value='5';fields.namedItem('orientation').value='3';submit(t,'properties');await t.flush();
  let saved=await t.project();assert.deepEqual(saved.blocks[0].position,{x:0,y:0,z:0});assert.equal(saved.blocks[0].orientation,0);
  t.event(document.querySelector('[data-nudge="x:1"]'),'click');assert.deepEqual((await t.project()).blocks[0].position,{x:0,y:0,z:0});
  await t.view('layer');assert(!t.$('physical-position').hidden);assert(fields.namedItem('y').readOnly);assert(!fields.namedItem('x').readOnly&&!fields.namedItem('z').readOnly);
  fields.namedItem('x').value='1';fields.namedItem('z').value='1';fields.namedItem('y').value='7';submit(t,'properties');await t.flush();assert.deepEqual((await t.project()).blocks[0].position,{x:1,y:0,z:1});
  t.event(document.querySelector('[data-nudge="y:1"]'),'click');assert.equal((await t.project()).blocks[0].position.y,0);
  t.$('layer-select').value='2';t.event('layer-select','change');await t.flush();assert.equal(t.$('selection-count').textContent,'0 selected');assert(t.$('properties').classList.contains('hidden'));
  t.click('select-all');assert.equal(t.$('selection-count').textContent,'1 selected');assert.equal(fields.namedItem('y').value,'2');
  t.$('custom-type').value='405';submit(t,'add-custom');await t.flush();saved=await t.project();assert.equal(saved.blocks.at(-1).position.y,2);
  await t.view('native');assert(!fields.namedItem('y').readOnly);fields.namedItem('y').value='3';submit(t,'properties');await t.flush();assert.equal((await t.project()).blocks.at(-1).position.y,3);
  await t.view('timeline');assert(t.$('physical-position').hidden);
 }finally{t.close();}
});
test('Display terminal is a contextual tab preserving form association and editor text',async()=>{
 const t=await appFixture();try{
  await t.open(small());assert(t.$('terminal-tab').hidden);const field=t.$('properties').elements.namedItem('initial');assert.equal(field.form,t.$('properties'));
  t.event(t.$('block-list').children[2],'click');assert(!t.$('terminal-tab').hidden);t.click('terminal-tab');assert(!t.$('terminal-panel').classList.contains('hidden'));assert(field.closest('.terminal-editor').classList.contains('terminal-enabled'));
  field.value='[set:counter=1]';t.event(field,'input');assert(field.closest('.terminal-editor').querySelector('.terminal-token-command'));
  t.$('properties').elements.namedItem('hasText').checked=true;document.querySelector('#terminal-panel button[type=submit]').click();await t.flush();assert((await t.project()).texts.some(text=>text.initial==='[set:counter=1]'));
  t.event(t.$('block-list').children[0],'click');assert(t.$('terminal-tab').hidden);assert(t.$('terminal-panel').classList.contains('hidden'));assert(!field.closest('.terminal-editor').classList.contains('terminal-enabled'));
  t.event(t.$('block-list').children[2],'click');t.click('terminal-tab');t.click('clear-selection');assert(t.$('terminal-tab').hidden);assert(t.$('terminal-panel').classList.contains('hidden'));
 }finally{t.close();}
});

test('layer duplication cannot change Y and native duplication accepts all axes',async()=>{
 const t=await appFixture({offline:false});try{
  await t.open(small());await t.view('layer');t.click('duplicate-selection');let fields=t.$('duplicate-form').elements;fields.namedItem('dx').value='1';fields.namedItem('dy').value='9';fields.namedItem('dz').value='2';submit(t,'duplicate-form');await t.flush();assert.deepEqual((await t.project()).blocks.at(-1).position,{x:1,y:0,z:2});
  await t.view('native');t.click('duplicate-selection');fields.namedItem('dx').value='1';fields.namedItem('dy').value='1';fields.namedItem('dz').value='1';submit(t,'duplicate-form');await t.flush();assert.deepEqual((await t.project()).blocks.at(-1).position,{x:2,y:1,z:3});
 }finally{t.close();}
});
test('simulation refresh preserves an active terminal completion and unsaved text',async()=>{
 const t=await appFixture();try{
  await t.open(small());t.event(t.$('block-list').children[2],'click');t.click('terminal-tab');t.click('sim-reset');await t.flush();const field=t.$('properties').elements.namedItem('initial');field.focus();field.value='[=]si';field.setSelectionRange(field.value.length,field.value.length);t.event(field,'input');t.key(' ',{code:'Space',ctrlKey:true},field);
  const list=field.closest('.terminal-editor').querySelector('.terminal-completions');assert(!list.hidden);t.click('sim-toggle');await t.flush();t.click('sim-step');await t.flush();assert.equal(field.value,'[=]si');assert(!list.hidden);assert.equal(document.activeElement,field);
  field.blur();t.click('sim-toggle');await t.flush();assert.equal(field.value,'[=]si');
 }finally{t.close();}
});

test('input actions distinguish a pulse from a toggle and reject forced gate states',async()=>{
 const t=await appFixture();try{
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},666).addBlock({x:1,y:0,z:0},409).connect('n1','n2');await t.open(doc);
  assert.equal(t.$('sim-toggle').textContent,'Press');t.click('sim-toggle');await t.flush();assert.equal(t.$('sim-cursor').max,'3');
  t.click('sim-reset');await t.flush();t.click('sim-toggle');await t.flush();assert.equal(t.$('sim-cursor').max,'3','a fresh press records the native pulse');
  t.event(t.$('block-list').children[1],'click');assert(t.$('sim-toggle').hidden);assert.equal(t.$('properties').elements.namedItem('active'),null);
  const forged=document.createElement('input');forged.name='active';forged.type='checkbox';forged.checked=true;t.$('properties').append(forged);submit(t,'properties');await t.flush();assert.equal((await t.project()).blocks[1].active,false);
  t.click('clear-selection');t.event('sim-toggle','click');
  await t.open(LogicDocument.create());await t.view('timeline');t.click('svg');await t.flush();assert.match(await t.downloads.at(-1).text(),/Initial states only/);
  await t.open(small());t.click('sim-toggle');await t.flush();await t.view('timeline');const original=t.$('diagram').getBoundingClientRect;t.$('diagram').getBoundingClientRect=()=>({left:-1,right:-1,width:10,top:0,height:10});t.click('sim-step');await t.flush();assert.equal(t.$('diagram').scrollLeft,-4,'cursor outside the viewport is brought toward its center');t.$('diagram').getBoundingClientRect=original;
 }finally{t.close();}
});

test('simplified menus, direct references, contextual positioning and child highlights form one editing flow',async()=>{
 const t=await appFixture({offline:false});try{
  await t.open(small());assert(t.$('file-menu').contains(t.$('save-project')));assert.equal(t.$('simulation-menu'),null);assert.equal(t.$('activity-panel'),null);assert.equal(t.$('properties').elements.namedItem('type'),null);assert.equal(t.$('advanced-properties'),null);assert(t.$('position-tab').hidden);assert(!document.querySelector('[data-panel="runtime"]').classList.contains('hidden'));assert(t.$('display-runtime').hidden);
  t.$('inspector-reference').value='SW_POWER';t.key('Enter',{},t.$('inspector-reference'));await t.flush();assert.match(t.$('edge-list').textContent,/SW_POWER → SW2/);assert.match(t.$('diagram').querySelector('[data-wire] title').textContent,/SW_POWER → SW2/);
  t.$('inspector-reference').value='discard';t.key('Escape',{},t.$('inspector-reference'));assert.equal(t.$('inspector-reference').value,'SW_POWER');t.key('a',{},t.$('inspector-reference'));t.$('inspector-reference').blur();
  document.querySelector('[data-library="selection"]').click();assert(!t.$('selection-library').classList.contains('hidden'));assert(t.$('placed-library').classList.contains('hidden'));
  await t.view('layer');assert(!t.$('position-tab').hidden);t.$('position-tab').click();assert(!t.$('properties').classList.contains('hidden'));assert.equal(t.$('diagram').querySelector('[data-block-id="n2"]').dataset.selectionRole,'controlled');assert.equal(t.$('diagram').querySelector('[data-block-id="n1"]').dataset.selectionRole,'selected');assert.equal(t.$('diagram').querySelector('[data-block-id="n3"]').dataset.selectionRole,undefined);
  const before=await t.project();for(const [name,value]of Object.entries({type:'409',hp:'1',extra:'63',active:'true'})){const input=document.createElement('input');input.name=name;input.value=value;t.$('properties').append(input);}submit(t,'properties');await t.flush();assert.deepEqual((await t.project()).blocks,before.blocks);
  await t.view('schematic');assert(t.$('position-tab').hidden);assert(!document.querySelector('[data-panel="runtime"]').classList.contains('hidden'));
  await t.view('native');t.native.onAction({mode:'move',blockId:'n1',position:{x:-2,y:-3,z:80}});await t.flush();assert.deepEqual((await t.project()).blocks[0].position,{x:-2,y:-3,z:80});t.click('undo');assert.deepEqual((await t.project()).blocks[0].position,{x:0,y:0,z:0});t.native.onAction({mode:'move',blockId:'n1',position:{x:2,y:0,z:0}});await t.flush();assert.match(t.$('message').textContent,/occupies/);
  t.native.onSelect('n3');assert(!t.$('display-runtime').hidden);t.native.onSelect('n1');assert(t.$('display-runtime').hidden);t.click('clear-selection');t.event('inspector-reference','change');
 }finally{t.close();}
});

test('selected controls list their outputs first and keep incoming links collapsed',async()=>{
 const doc=LogicDocument.create('Directed controls').addBlock({x:0,y:0,z:0},666).addBlock({x:3,y:0,z:0},409).addBlock({x:6,y:0,z:0},405).connect('n3','n1').connect('n1','n2');
 const t=await appFixture();try{
  await t.open(doc);document.querySelector('[data-inspector="links"]').click();
  const outgoing=t.$('edge-list').querySelector('[data-connection-direction="outgoing"]'),incoming=t.$('edge-list').querySelector('[data-connection-direction="incoming"]');
  assert(outgoing);assert(incoming);assert.equal(t.$('edge-list').firstElementChild,outgoing);assert.match(outgoing.textContent,/SW1 → OR2/);assert.doesNotMatch(outgoing.textContent,/SW3/);assert.equal(incoming.tagName,'DETAILS');assert.equal(incoming.open,false);assert.match(incoming.textContent,/SW3 → SW1/);assert.deepEqual((await t.project()).connections,doc.snapshot().connections);
  incoming.open=true;incoming.querySelector('button').click();await t.flush();assert.equal(t.$('edge-list').querySelector('[data-connection-direction="incoming"]'),null);assert.deepEqual((await t.project()).connections.flatMap(g=>g.controllers.map(c=>c.position)),[{x:0,y:0,z:0}]);t.click('undo');
  await t.view('layer');assert.equal(t.$('diagram').querySelector('[data-block-id="n2"]').dataset.selectionRole,'controlled');assert.equal(t.$('diagram').querySelector('[data-block-id="n3"]').dataset.selectionRole,undefined);
  t.event(t.$('block-list').children[1],'click');assert.match(t.$('edge-list').textContent,/No outgoing connections/);assert.equal(t.$('edge-list').querySelector('[data-connection-direction="outgoing"]'),null);assert.equal(t.$('edge-list').querySelector('details').open,false);
  t.event(t.$('block-list').children[0],'click');t.$('edge-list').querySelector('[data-connection-direction="outgoing"] button').click();await t.flush();assert.match(t.$('edge-list').textContent,/No outgoing connections/);assert.equal(t.$('edge-list').querySelector('details').open,false);
  t.click('clear-selection');assert.equal(t.$('edge-list').textContent,'');assert.equal(t.$('connect').disabled,true);
 }finally{t.close();}
});

test('every component selection reveals its direct outputs in schematic and layer',async()=>{
 let doc=LogicDocument.create('All component outputs');const types=[666,405,409,410,407,662,479];for(const [i,type]of types.entries())doc=doc.addBlock({x:i*3,y:0,z:0},type);for(let i=1;i<types.length;i++)doc=doc.connect('n'+i,'n'+(i+1));
 const t=await appFixture();try{
  await t.open(doc);const wires=()=>[...t.$('diagram').querySelectorAll('[data-wire]')].map(e=>[e.dataset.edgeId,e.getAttribute('d'),e.getAttribute('stroke-width')]);const allWires=wires();
  for(let i=1;i<=types.length;i++){
   t.event(t.$('block-list').children[i-1],'click');const id='n'+i,next='n'+(i+1);assert.equal(t.$('diagram').querySelector('[data-block-id="'+id+'"]').dataset.selectionRole,'selected');
   if(i<types.length)assert.equal(t.$('diagram').querySelector('[data-block-id="'+next+'"]').dataset.selectionRole,'controlled');
   assert.deepEqual(wires(),allWires);assert.equal(t.$('diagram').querySelectorAll('.selected-output').length,0);assert(!t.$('diagram').classList.contains('has-output-selection'));if(i>1)assert.equal(t.$('diagram').querySelector('[data-block-id="n'+(i-1)+'"]').dataset.selectionRole,undefined);
   if(i<types.length)assert.equal(t.$('edge-list').querySelector('[data-connection-direction="outgoing"] .connection-row').textContent.includes(' → '),true);
  }
  await t.view('layer');t.event(t.$('block-list').children[3],'click');assert.equal(t.$('diagram').querySelector('[data-block-id="n5"]').dataset.selectionRole,'controlled');assert.equal(t.$('diagram').querySelector('[data-block-id="n3"]').dataset.selectionRole,undefined);
  await t.view('schematic');t.event(t.$('block-list').children[1],'click');t.event(t.$('block-list').children[3],'click',{ctrlKey:true});assert.equal(t.$('diagram').querySelectorAll('[data-selection-role=controlled]').length,2);assert.deepEqual(wires(),allWires);t.click('clear-selection');assert(!t.$('diagram').classList.contains('has-output-selection'));assert.equal(t.$('diagram').querySelectorAll('[data-selection-role],.selected-output').length,0);assert.deepEqual((await t.project()).connections,doc.snapshot().connections);
 }finally{t.close();}
});
test('array dialog previews collisions and applies a complete array in one undo',async()=>{
 const t=await appFixture();try{
  await t.open(small().addBlock({x:1,y:1,z:0},407));await t.view('layer');
  t.$('layer-adjacent').click();assert.equal(t.$('diagram').querySelectorAll('[data-adjacent]').length,1);
  t.click('duplicate-selection');const f=t.$('duplicate-form').elements;
  f.namedItem('copies').value='2';f.namedItem('dz').value='0';t.event('duplicate-form','input');
  assert(t.$('copy-apply').disabled);assert.match(t.$('copy-preview').textContent,/occupied/);
  f.namedItem('dz').value='3';f.namedItem('rows').value='2';f.namedItem('rx').value='-2';t.event('duplicate-form','input');
  assert(!t.$('copy-apply').disabled,t.$('copy-preview').textContent);assert.match(t.$('copy-preview').textContent,/5 new/);
  submit(t,'duplicate-form');await t.flush();assert.equal(t.$('block-count').textContent,'9');
  t.click('undo');assert.equal(t.$('block-count').textContent,'4');
  t.$('layer-adjacent').click();assert.equal(t.$('diagram').querySelectorAll('[data-adjacent]').length,0);
 }finally{t.close();}
});
test('move dialog previews a whole selection and keeps the selected layer fixed',async()=>{
 const t=await appFixture();try{
  await t.open(small());await t.view('layer');t.click('select-all');
  t.event(t.$('diagram').querySelector('[data-block-id=n1]'),'contextmenu',{});t.$('layer-adjacent').click();menu(t,'Move, rotate, mirror…');
  const f=t.$('duplicate-form').elements;
  assert(t.$('copy-apply').disabled);assert.match(t.$('copy-preview').textContent,/offset/);
  f.namedItem('dx').value='2';f.namedItem('dy').value='8';t.event('duplicate-form','input');
  assert.match(t.$('copy-preview').textContent,/3 moved/);
  submit(t,'duplicate-form');await t.flush();
  assert.deepEqual((await t.project()).blocks.map(b=>b.position),[2,4,6].map(x=>({x,y:0,z:0})));
  assert.equal(t.$('selection-count').textContent,'3 selected');t.click('undo');
  assert.deepEqual((await t.project()).blocks[0].position,{x:0,y:0,z:0});
 }finally{t.close();}
});
test('native group drag and rotation keep selection and undo together',async()=>{
 const t=await appFixture({offline:false});try{
  await t.open(small());await t.view('native');t.click('select-all');
  t.native.onAction({mode:'move',blockId:'n1',position:{x:2,y:1,z:0},ids:['n1','n2','n3']});await t.flush();
  assert.equal((await t.project()).blocks[2].position.x,6);assert.equal(t.$('selection-count').textContent,'3 selected');
  t.click('undo');t.click('select-all');t.click('move-selection');
  t.$('transform-kind').value='+y';t.event('duplicate-form','input');assert(!t.$('copy-apply').disabled);
  submit(t,'duplicate-form');await t.flush();assert.equal((await t.project()).blocks[1].position.z,-2);
  t.click('undo');assert.equal((await t.project()).blocks[1].position.x,2);
 }finally{t.close();}
});
test('outline preview names the obstruction and allows an occupied interior with one undo',async()=>{
 const t=await appFixture();try{
  await t.open(LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:1},407).updateBlock('n2',{label:'Core'}));
  await t.view('layer');t.click('duplicate-selection');
  const f=t.$('duplicate-form').elements;
  for(const [k,v] of Object.entries({copies:2,rows:3,dx:1,dz:0,rx:0,rz:1}))f.namedItem(k).value=String(v);
  t.event('duplicate-form','input');assert.equal(t.$('copy-apply').disabled,true);assert.match(t.$('copy-preview').textContent,/Core.*1,0,1/);
  t.$('copy-outline').checked=true;t.event('duplicate-form','input');
  assert.equal(t.$('copy-plan').children.length,8);assert.equal(t.$('copy-apply').disabled,false);
  submit(t,'duplicate-form');await t.flush();assert.equal(t.$('block-count').textContent,'9');
  t.key('z',{ctrlKey:true});await t.flush();assert.equal(t.$('block-count').textContent,'2');
  t.click('select-all');t.click('duplicate-selection');assert(t.$('duplicate-dialog').open);assert.equal(t.$('copy-outline').checked,false);assert.equal(t.$('copy-outline').disabled,true);
 }finally{t.close();}
});
