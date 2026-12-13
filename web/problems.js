import {technical,translate} from './language.js';
import {icon} from './interface-icons.js';
/** @fileoverview On-demand project checks, separate from the event trace. */
import {nativeStyle,orientationCount} from '/src/commands/NativeTransform.js';
import {exportRisks} from '/src/adapters/SmtplAdapter.js';
import {analyzeCircuit,blockBehavior} from '/src/index.js';
import {blockReference} from '/src/visual/BlockReference.js';
import {analyzeDisplayText} from '/src/terminal/DisplaySyntax.js';

const $=id=>document.getElementById('problem-'+id);
const key=({x,y,z})=>[x,y,z].join(',');
const pageSize=50;
export function collectProblems(doc,routes,{catalogue=new Map(),cycle,collision}={}){
 const rows=[],data=doc.readOnly(),edges=new Map(doc.getEdges().map(e=>[e.id,e]));
 const names=new Map(data.blocks.map(b=>[b.id,blockReference(b)]));
 function add(source,item){
  const edgeId=item.edgeId??item.recordId;
  const edge=edges.get(edgeId);
  const ids=item.ids??(edge?[edge.controllerId,edge.targetId].filter(Boolean):[item.blockId].filter(Boolean));
  const reference=item.ids?names.get(ids[0]):ids.map(id=>names.get(id)).join(' → ');
  const message=item.blockId?item.message.replace(item.blockId+': ',''):item.message;
  rows.push({source,code:item.code,severity:item.severity??'warning',message,edgeId,ids,reference});
 }
 for(const issue of doc.diagnostics())add('Structure',issue);
 const analysis=analyzeCircuit(doc,{railPreview:true});
 for(const issue of analysis.diagnostics){
  if(issue.code==='W_PASSIVE_BLOCK'||issue.code==='E_UNSUPPORTED_BLOCK')
    add('Simulation',{...issue,code:'I_UNSIMULATED',severity:'info'});
  if(issue.code!=='W_PASSIVE_BLOCK')add('Simulation',issue);
 }
 const incoming=new Set(),attached=new Set(),references=new Map();
 for(const e of edges.values()){
  incoming.add(e.targetId);attached.add(e.controllerId);attached.add(e.targetId);
 }
 for(const link of analysis.displayLinks)attached.add(link.sourceId);
 for(const block of data.blocks){
  const blockId=block.id,name=names.get(blockId);
  if(!references.has(name))references.set(name,[]);
  references.get(name).push(blockId);
  if(!attached.has(blockId))add('Structure',{blockId,code:'I_ISOLATED',severity:'info',message:'No incoming or outgoing connection.'});
  // A delay can intentionally act as an external source. Only flag gates
  // with no signal path into the gate, never impose an input count.
  if(!incoming.has(blockId)&&['and','or','not','flip-flop'].includes(blockBehavior(block.type).kind))
    add('Structure',{blockId,code:'W_MISSING_INPUT',message:'No input found. Check whether a controller should feed this gate.'});
  const count=orientationCount(nativeStyle(block.type,catalogue));
  if(count&&block.orientation>=count)add('Structure',{blockId,code:'E_ORIENTATION',severity:'error',message:'Orientation '+block.orientation+' is outside 0–'+(count-1)+' for this block style.'});
 }
 for(const [reference,ids] of references)if(ids.length>1)add('Structure',{ids,code:'W_DUPLICATE_REFERENCE',message:ids.length+' blocks share the reference '+reference+'.'});
 if(collision)add('Structure',{blockId:collision.id,code:'E_COLLISION',severity:'error',message:'Rejected move or placement · cell '+collision.cell+' is occupied. No block was moved.'});
 for(const issue of exportRisks(data,data.templateVersion)){
  const blockId=issue.position?doc.blockAt(issue.position)?.id:issue.blockId;
  add('Export',{...issue,blockId,code:issue.code==='E_RANGE'?'E_DATA_LOSS':issue.code,severity:'error'});
 }
 if(cycle?.status==='limit')add('Simulation',{code:'I_CYCLE_UNPROVEN',severity:'info',message:cycle.reason});

 const texts=new Map(data.texts.map(t=>[key(t.position),t.initial]));
 for(const b of data.blocks){
  if(b.type!==479)continue;
  const text=texts.get(key(b.position));
  if(text)for(const issue of analyzeDisplayText(text).diagnostics)add('Display',{...issue,blockId:b.id});
 }
 for(const edgeId of routes??[])add('Drawing',{edgeId,code:'W_UNROUTED',message:'No clear route. Check locked paths, waypoints and symbol spacing.'});
 const rank={error:0,warning:1,info:2};
 return rows.sort((a,b)=>rank[a.severity]-rank[b.severity]);
}

export function installProblems(host){
 const dialog=$('dialog'),list=$('list'),query=$('query'),severity=$('severity'),source=$('source');
 const tr=key=>translate(document,key);
 function description(row){
  const text=tr(row.code);
  return text===row.code?technical(document,row):text;
 }
 let scope;
 let rows=[],matches=[],page=0,cursor=-1,project,lastCollision,lastCycle;
 function filter(){
  page=0;cursor=-1;
  const term=query.value.trim().toLowerCase();
  matches=rows.filter(r=>(!severity.value||severity.value===r.severity)&&(!source.value||source.value===r.source)&&
   [r.reference,r.message,description(r),r.code,r.edgeId,tr(r.source),tr(r.severity),...r.ids].join(' ').toLowerCase().includes(term));
  render();
 }
 function scan(){
  project=host.document();
  const svg=host.routes();
  const routes=svg&&[...svg.querySelectorAll('[data-routing-error]')].map(node=>node.dataset.routingError);
  const context=host.context();
  rows=collectProblems(project,routes,context);
  lastCollision=context.collision;lastCycle=context.cycle?.status==='limit';
  scope=routes?'Project inputs · current schematic routes':'Project inputs · open the detailed schematic to include routing checks';
  $('scope').textContent=tr(scope);
  filter();
 }
 function go(i){
  cursor=i;
  const row=matches[i];
  dialog.close();
  host.locate(row);
  host.status(row.code+' · '+row.reference+' · '+description(row));
 }
 function render(){
  const start=page*pageSize,end=Math.min(start+pageSize,matches.length);
  $('count').textContent=matches.length?(start+1)+'–'+end+' '+tr('of')+' '+matches.length:tr(rows.length?'No matches':'No findings');
  $('prev').disabled=!page;$('next').disabled=end===matches.length;$('save').disabled=!matches.length;
  list.replaceChildren();
  matches.slice(start,end).forEach((row,i)=>{
   const li=document.createElement('li'),heading=document.createElement('strong'),message=document.createElement('div');
   message.className='problem-description';
   li.dataset.code=row.code;li.dataset.severity=row.severity;
   heading.textContent=[tr(row.severity),tr(row.source),row.code].join(' · ');
   message.textContent=description(row);
   if(message.textContent!==row.message){
    const details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent=tr('Technical details');const context=[row.reference,row.edgeId].filter(Boolean).join(' · ');
    const detail=row.code==='W_RAIL_PREVIEW'?tr('Manual rail contacts only. Dock motion and speed are not simulated.'):technical(document,row);
    details.append(summary,[context,detail].filter(Boolean).join(' · '));message.append(details);
   }
   li.append(heading,message);
   if(row.ids.length){
    const button=document.createElement('button');button.append(row.reference,icon(document,'pop'));
    button.title=tr('Locate')+' '+row.reference;button.onclick=()=>go(start+i);li.append(button);
   }
   list.append(li);
  });
  list.scrollTop=0;
 }
 function open(){scan();dialog.showModal();query.focus();query.select();}
 $('status').onclick=document.getElementById('problems').onclick=open;
 for(const el of [query,severity,source])el.oninput=filter;
 $('prev').onclick=()=>{page--;render();};
 $('next').onclick=()=>{page++;render();};
 $('close').onclick=()=>dialog.close();
 $('save').onclick=()=>host.save(JSON.stringify({name:project.readOnly().name,scope,findings:matches},null,2));
 return reverse=>{
  const context=host.context();
  if(project!==host.document()||lastCollision!==context.collision||lastCycle!==(context.cycle?.status==='limit'))scan();
  const n=matches.length;
  let i=cursor<0&&reverse?0:cursor;
  for(let j=0;j<n;j++){
   i=(i+(reverse?-1:1)+n)%n;
   if(matches[i].ids.length){go(i);return;}
  }
  open();
 };
}
