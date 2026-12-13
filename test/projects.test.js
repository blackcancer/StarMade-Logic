/** @fileoverview Local recovery must survive reopening and stay separate from saved project files. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {appFixture} from './support/app-fixture.mjs';

test('local recovery and snapshots preserve native data across sessions',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  click('projects');
  assert($('projects-dialog').open);
  $('snapshot-title').value='Before renaming';click('make-snapshot');
  assert.equal($('project-records').children.length,1);
  click('projects-close');
  $('inspector-reference').value='MainClock';event('inspector-reference','change');
  event(window,'pagehide');
  assert.match($('dirty').textContent,/Modified/);
  click('projects');
  assert.equal($('project-records').children.length,2);
  const old=$('project-records').lastElementChild;
  old.querySelector('[data-compare]').click();
  assert.match($('revision-summary').textContent,/1 changed/);
  t.confirm(false);old.querySelector('[data-restore]').click();
  assert.equal($('inspector-reference').value,'MainClock');
  t.confirm(true);old.querySelector('[data-restore]').click();
  assert.notEqual($('inspector-reference').value,'MainClock');
  click('projects');$('project-records').firstElementChild.querySelector('[data-restore]').click();
  assert.equal($('inspector-reference').value,'MainClock');
 }finally{t.close();}
});

test('snapshot comparison, malformed records, quota, cancellation, and clearing a draft on undo',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  window.localStorage.setItem('sml.projects.v1.invalid','{');
  click('projects');assert.match($('revision-summary').textContent,/Unreadable/);
  click('make-snapshot');assert.match($('revision-summary').textContent,/Name/);
  $('snapshot-title').value='Clock';click('make-snapshot');click('projects-close');
  click('remove');event(window,'pagehide');event(window,'pagehide');click('projects');
  const rows=$('project-records');rows.lastElementChild.querySelector('[data-compare]').click();
  assert.match($('revision-summary').textContent,/1 removed/);
  rows.firstElementChild.querySelector('[data-compare]').click();
  assert.match($('revision-summary').textContent,/0 changed/);
  click('projects-close');click('undo');click('projects');assert.equal(rows.children.length,1);
  window.confirm=()=>false;rows.firstElementChild.querySelector('[data-delete]').click();assert.equal(rows.children.length,1);
  window.confirm=()=>true;rows.firstElementChild.querySelector('[data-delete]').click();assert.equal(rows.children.length,0);
  click('projects-close');click('new');click('projects');$('snapshot-title').value='Empty';click('make-snapshot');click('projects-close');
  click('demo');click('projects');rows.firstElementChild.querySelector('[data-compare]').click();assert.doesNotMatch($('revision-summary').textContent,/^0 added/);
  Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled');}});
  $('snapshot-title').value='No quota';click('make-snapshot');assert.match($('revision-summary').textContent,/Storage disabled/);
 }finally{t.close();}
});

test('save as normalises the filename, honours cancellation and uses the existing disk writer',async()=>{
 const t=await appFixture({offline:false});
 try{
  const {click,$}=t;
  click('save-as');click('save-as-close');assert(!$('save-as-dialog').open);
  click('save-as');$('save-as-name').value=' ';click('save-copy');assert($('save-as-dialog').open);
  let name;
  window.showSaveFilePicker=async options=>{name=options.suggestedName;return {createWritable:async()=>({write:async()=>{},close:async()=>{}})};};
  $('save-as-name').value='Main/clock.smlogic.json';click('save-copy');await t.flush();
  assert.equal(name,'Main-clock.smlogic.json');assert(!$('save-as-dialog').open);
 }finally{t.close();}
});

test('recent files stay bounded and a preview can be cancelled without replacing the current circuit',async()=>{
 const t=await appFixture();
 try{
  const {LogicDocument}=await import('../src/index.js');
  const {click,$}=t;
  for(let i=0;i<6;i++)await t.open(LogicDocument.create('Edition '+i));
  click('projects');assert.equal($('project-records').children.length,5);
  assert.match($('project-records').firstElementChild.textContent,/Edition 5/);
  click('projects-close');
  click('preview-template');assert.equal($('preview-file').accept,'.smtpl');
  globalThis.fetch=async()=>({ok:true,json:async()=>LogicDocument.create('Preview').addBlock({x:1,y:0,z:0},410).snapshot()});
  const file=async files=>{Object.defineProperty($('preview-file'),'files',{configurable:true,value:files});t.event('preview-file','change');await t.flush();};
  await file([]);await file([{size:67108865}]);assert.match($('message').textContent,/64 MiB/);
  const files=[{name:'example.smtpl',size:10,arrayBuffer:async()=>new ArrayBuffer(10)}];
  await file(files);assert($('preview-dialog').open);assert($('preview-image').querySelector('[data-block-id]'));
  click('preview-close');assert.equal($('project-name').textContent,'Edition 5');
  await file(files);click('preview-open');assert.equal($('project-name').textContent,'Preview');
  let large=LogicDocument.create();
  for(let i=0;i<101;i++)large=large.addBlock({x:i,y:0,z:0},410);
  globalThis.fetch=async()=>({ok:true,json:async()=>large.snapshot()});
  await file(files);assert.equal($('preview-image').querySelectorAll('rect').length,101);
  t.confirm(false);$('inspector-reference').value='Revised';t.event('inspector-reference','change');click('preview-open');assert($('preview-dialog').open);
  click('preview-close');await t.open(large);assert.equal($('project-name').textContent,'Preview');
 }finally{t.close();}
});

test('home searches local copies, filters categories and opens independent tabs without replacing edits',async()=>{
 const t=await appFixture();
 try{
  const {click,$,event}=t;
  click('project-home');assert($('projects-dialog').open);assert(!$('project-empty').hidden);
  $('snapshot-title').value='Clock baseline';click('make-snapshot');click('projects-close');
  $('inspector-reference').value='ChangedClock';event('inspector-reference','change');
  click('projects');
  const list=$('project-records');
  assert.equal(list.children.length,2);
  $('project-kind').value='draft';event('project-kind','change');assert.equal(list.querySelectorAll('div:not([hidden])').length,1);
  assert.match(list.querySelector('div:not([hidden])').textContent,/Recovery/);
  $('project-query').value='BASELINE';event('project-query','input');assert(!$('project-empty').hidden);
  $('project-kind').value='snapshot';event('project-kind','change');assert.equal(list.querySelectorAll('div:not([hidden])').length,1);
  list.querySelector('div:not([hidden])').querySelector('[data-compare]').click();
  assert.match($('revision-details').textContent,/ChangedClock/);
  $('revision-details').querySelector('button').click();assert(!$('projects-dialog').open);
  assert.equal($('inspector-reference').value,'ChangedClock');
  click('projects');list.lastElementChild.querySelector('[data-tab]').click();
  assert.equal($('block-count').textContent,'22');assert.notEqual($('inspector-reference').value,'ChangedClock');
  click('close-tab');assert.equal($('inspector-reference').value,'ChangedClock');
  click('projects');click('home-clock');assert.equal($('block-count').textContent,'22');
  click('projects');click('home-demo');assert.notEqual($('block-count').textContent,'22');
  click('projects');click('home-blank');assert.equal($('block-count').textContent,'0');
  click('projects');click('home-open');assert(!$('projects-dialog').open);
 }finally{t.close();}
});

test('revision details distinguish direction, movement, external contacts and optional metadata',async()=>{
 const {LogicDocument}=await import('../src/index.js');
 const {difference}=await import('../web/projects.js');
 const base=LogicDocument.create().addBlock({x:0,y:0,z:0},405).addBlock({x:1,y:0,z:0},410);
 const prev=base.connect('n1','n2');
 const next=base.connect('n2','n1').updateBlock('n1',{label:'Main',locked:true});
 const changes=difference(next,prev);
 assert.deepEqual(changes.details.map(d=>d.text).slice(-2),['− SW1 → NOT2','+ NOT2 → Main']);
 assert.match(changes.details[0].text,/locked/);
 const data=prev.snapshot();data.connections[0].target.x=108;
 const external=new LogicDocument(data);
 assert.match(difference(external,prev).details.at(-1).text,/External.*108/);
 data.connections[0].controllers[0].position.x=109;
 assert.match(difference(new LogicDocument(data),external).details.at(-1).text,/External.*109/);
 const changed=prev.snapshot();changed.blocks[0].position.x=2;changed.connections[0].controllers[0].position.x=2;
 assert.equal(difference(new LogicDocument(changed),prev).details.length,1);
 assert.match(difference(prev,next).details[0].text,/Main/);
 const framed=base.snapshot();framed.groups=[{name:'G',note:'',colour:'#86acd1',collapsed:false,members:['n1']}];
 assert.match(difference(base,new LogicDocument(framed)).summary,/groups/);
 assert.equal(difference(base,base).details.length,0);
});

test('home shows construction previews and portable project details through settings, undo and QR',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const {LogicDocument}=await import('../src/index.js');
  const {planCode,fromLink}=await import('../web/plan.js');
  click('project-home');assert.match($('home-current').textContent,/22 blocks · 25 links/);
  click('home-settings');
  const form=$('project-form').elements;
  const info={author:'Ada',version:'R2',description:'<img> timing'};
  for(const [key,value] of Object.entries(info))form.namedItem(key).value=value;
  event('project-form','submit');
  click('undo');click('project-settings');assert.equal(form.namedItem('author').value,'');click('close-project');click('redo');
  const saved=await t.project();
  assert.deepEqual(saved.info,info);
  const doc=new LogicDocument(saved);
  assert.deepEqual(fromLink(planCode(doc).url).snapshot(),saved);
  for(const invalid of [{...info,version:4},{...info,unknown:true},{...info,description:'x'.repeat(2049)}])assert.throws(()=>new LogicDocument({...saved,info:invalid}));
  click('project-home');assert.match($('home-current').textContent,/Ada · R2/);assert(!$('home-current').querySelector('img'));
  $('snapshot-title').value='Revision';click('make-snapshot');
  const row=$('project-records').firstElementChild;
  assert(row.querySelector('svg.project-thumb path'));assert.match(row.textContent,/Ada · R2/);
  $('project-query').value='TIMING';event('project-query','input');assert(!row.hidden);
  click('projects-close');click('project-settings');
  assert.equal(form.namedItem('author').value,'Ada');
  for(const key of Object.keys(info))form.namedItem(key).value='';
  event('project-form','submit');assert.equal((await t.project()).info,undefined);
 }finally{t.close();}
});

test('local favourites and categories stay searchable after recent rotation and draft cleanup',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  const {LogicDocument}=await import('../src/index.js');
  await t.open(LogicDocument.create('Archive'));
  click('project-home');
  const list=$('project-records'),filter=(id,value)=>{$(id).value=value;event(id,'change');};
  const star=()=>list.querySelector('[data-kind=library] [data-favourite]');
  list.querySelector('[data-favourite]').click();assert.equal(star().getAttribute('aria-pressed'),'true');
  click('projects-close');
  for(let i=0;i<6;i++)await t.open(LogicDocument.create('Fresh '+i));
  click('projects');filter('project-kind','favourite');
  assert.equal(list.querySelectorAll('div:not([hidden])').length,1);assert.match(star().parentElement.textContent,/Archive/);
  const setCategory=(row,name)=>{row.querySelector('[data-classify]').click();$('category-name').value=name;event('category-form','submit');};
  setCategory(star().parentElement,'  Gates  ');
  filter('project-category','Gates');assert(!star().parentElement.hidden);
  star().click();assert(star().parentElement.hidden);
  filter('project-kind','library');assert(!star().parentElement.hidden);
  setCategory(star().parentElement,'');assert.equal($('project-category').value,'');
  star().parentElement.querySelector('[data-classify]').click();click('category-cancel');assert(!$('category-dialog').open);
  click('projects-close');click('home-clock');
  $('inspector-reference').value='Named';event('inspector-reference','change');click('projects');
  setCategory(list.querySelector('[data-kind=draft]'),'Clocks');
  click('projects-close');click('undo');click('projects');
  filter('project-category','Clocks');assert.equal(list.querySelectorAll('div:not([hidden])').length,1);
  assert.equal(list.querySelector('div:not([hidden])').dataset.kind,'library');
  $('snapshot-title').value='Snapshot';click('make-snapshot');
  const snap=list.querySelector('[data-kind=snapshot]');snap.querySelector('[data-favourite]').click();
  assert.equal(list.querySelectorAll('[data-kind=snapshot]').length,1);
  assert.equal(list.querySelector('[data-kind=snapshot] [data-favourite]').getAttribute('aria-pressed'),'true');
 }finally{t.close();}
});

test('named variants persist independently, protect the source and report unavailable storage',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  $('inspector-reference').value='Before';event('inspector-reference','change');
  const source=await t.project();
  click('save-as');$('save-as-name').value=' ';click('save-variant');
  assert($('save-as-dialog').open);assert.equal(document.activeElement,$('save-as-name'));
  $('save-as-name').value='  Timing B  ';click('save-variant');
  assert(!$('save-as-dialog').open);assert.equal($('project-name').textContent,'Timing B');
  assert($('undo').disabled);assert.equal($('dirty').textContent,'');
  assert.deepEqual(await t.project(),{...source,name:'Timing B'});
  $('inspector-reference').value='After';event('inspector-reference','change');
  document.querySelector('[data-project-tab="0"]').click();
  assert.deepEqual(await t.project(),source);assert.match($('dirty').textContent,/Modified/);
  click('projects');const row=$('project-records').querySelector('[data-kind=library]');
  assert.match(row.textContent,/Timing B/);row.querySelector('[data-tab]').click();
  assert.equal($('inspector-reference').value,'Before');
  click('save-as');$('save-as-name').value='Quota';
  Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('disabled');}});
  click('save-variant');assert($('save-as-dialog').open);assert.match($('variant-error').textContent,/disabled/);
  assert.equal($('project-name').textContent,'Timing B');
  click('save-as-close');click('save-as');assert.equal($('variant-error').textContent,'');
 }finally{t.close();}
});

test('project home localizes actions and counts, keeps user titles, and clears stale comparisons',async()=>{
 const t=await appFixture(),{$,click,event}=t;
 try{
  $('ui-language').value='fr';event('ui-language','change');
  click('projects');$('snapshot-title').value='Open';click('make-snapshot');
  const row=()=>$('project-records').querySelector('[data-kind=snapshot]');
  assert.match(row().textContent,/Open.*22 blocs.*25 liaisons/);
  assert.equal(row().querySelector('[data-tab]').textContent,'Nouvel onglet');
  row().querySelector('[data-compare]').click();assert(!$('compare-drawings').hidden);
  assert.match($('revision-summary').textContent,/0 ajout/);
  $('project-query').value='none';event('project-query','input');
  assert($('compare-drawings').hidden);assert.equal($('compare-drawings').onclick,null);
  $('project-query').value='';event('project-query','input');
  row().querySelector('[data-favourite]').click();
  assert.equal(document.activeElement,row().querySelector('[data-favourite]'));
  $('project-kind').value='favourite';event('project-kind','change');
  row().querySelector('[data-favourite]').click();assert.equal(document.activeElement,$('project-query'));
  click('projects-close');
  Object.defineProperty(document,'hidden',{configurable:true,value:false});event(document,'visibilitychange');
  click('remove');Object.defineProperty(document,'hidden',{configurable:true,value:true});event(document,'visibilitychange');
  assert.equal($('local-state').textContent,'Enregistré localement');
 }finally{t.close();}
});
