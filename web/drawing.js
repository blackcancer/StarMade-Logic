/** @fileoverview Paper sheets use tenths of a millimetre. The SVG preview is the print master. */
import {LogicDocument,exportSchematicSvg,resolveBlockVisual,blockBehavior} from '/src/index.js';
import {network} from './network.js';
import {vectorExport} from './vector-export.js';
import {technical,translate} from './language.js';
import {wiringPages,drawWiring} from './paper-links.js';
import {installTemplates,drawingDefaults,layoutDefaults} from './drawing-templates.js';
import {railDirection} from '/src/simulation/RailAnalysis.js';
import {schematicSymbol} from '/src/visual/SchematicSymbols.js';
import {planCode,attachment} from './plan.js';
import {blockReference} from '/src/visual/BlockReference.js';

const ink='#172637',blue='#315e82',line='#9aaebf';
const $=key=>document.getElementById('drawing-'+key);
function svg(parent,tag,attributes){
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v);
 parent?.append(node);
 return node;
}
function text(parent,x,y,value,size=26,fill=ink,max=Infinity){
 const node=svg(parent,'text',{x,y,fill,'font-size':size,'font-family':'sans-serif'});
 node.textContent=value;
 if(String(value).length*size*.61>max){
  node.setAttribute('lengthAdjust','spacingAndGlyphs');node.setAttribute('textLength',max);
 }
 return node;
}
function paper(options){
 const [a,b]={A1:[594,841],A2:[420,594],A3:[297,420],A4:[210,297]}[options.paper];
 return options.orientation==='portrait'?[a,b]:[b,a];
}
function paperDiagram(source,mono,screen){
 const diagram=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
 if(!screen)for(const node of diagram.querySelectorAll('[fill],[stroke],[color]')){
  for(const name of ['stroke','fill','color']){
   const value=node.getAttribute(name);
   if(!value?.startsWith('#'))continue;
   const wire=node.hasAttribute('data-wire')||node.hasAttribute('data-wire-arrow');
   let colour=ink;
   if((value==='#0e1117'||value==='#141921')&&!wire)colour='#fff';
   else if(!mono&&wire)colour='rgb('+value.slice(1).match(/../g).map(hex=>Math.round(parseInt(hex,16)*.57)).join(',')+')';
   node.setAttribute(name,colour);
  }
 }
 const caption=diagram.querySelector('[data-diagram-caption]');
 if(caption){
  caption.previousElementSibling.remove();caption.remove();
  const [x,y,w,h]=diagram.getAttribute('viewBox').split(' ').map(Number);
  diagram.setAttribute('viewBox',[x,y+65,w,h-65].join(' '));
 }
 for(const node of diagram.querySelectorAll('[data-reference]')){
  node.setAttribute('font-size',14);node.setAttribute('font-weight','600');
 }
 for(const node of diagram.querySelectorAll('[tabindex]'))node.removeAttribute('tabindex');
 return diagram;
}
function parts(blocks){
 const types=new Map();
 for(const b of blocks){
  if(!types.has(b.type))types.set(b.type,[]);
  types.get(b.type).push(blockReference(b));
 }
 const rows=[];
 for(const [type,refs] of [...types].sort(([a],[b])=>a-b)){
  const visual=resolveBlockVisual({type,active:false});
  const name=visual.name==='Block '+type?blockBehavior(type).name:visual.name;
  let row=['#'+type,name,refs.length,''];
  for(const ref of refs){
   if(row[3]&&row[3].length+ref.length>44){rows.push(row);row=['#'+type,'','',''];}
   row[3]+=row[3]?', '+ref:ref;
  }
  rows.push(row);
 }
 return rows;
}
const point=p=>[p.x,p.y,p.z].join(', ');
// Position internal divisions from the paper centre. Only the corner fields absorb the remainder.
function drawZones(sheet,w,h,colour,centresOnly){
 const a4=Math.min(w,h)===2100;
 const grid=svg(sheet,'g',{'data-zone-border':'',fill:'none',stroke:colour,'stroke-width':3.5});
 const axis=(length,start,end,side,opposite,horizontal)=>{
  const count=2*Math.round(length/1000);
  let previous=start;
  for(let i=1;i<=count;i++){
   const pos=i===count?end:length/2+500*(i-count/2);
   const mid=(previous+pos)/2;
   for(const far of [false,true]){
    const edge=far?(horizontal?h:w)-50:horizontal?50:150;
    const inside=edge+(far?-50:50);
    if(i<count&&(!centresOnly||i===count/2)){
     const centre=i===count/2,tip=centre?inside+(far?-100:100):inside;
     const coords=horizontal?{x1:pos,x2:pos,y1:edge,y2:tip}:{y1:pos,y2:pos,x1:edge,x2:tip};
     const mark=svg(grid,'line',{'data-side':far?opposite:side,...coords});
     if(centre){mark.dataset.centre='';mark.setAttribute('stroke-width',7);}
    }
    if(!centresOnly&&(!a4||horizontal!==far)){
     const x=horizontal?mid:(edge+inside)/2,y=horizontal?(edge+inside)/2:mid;
     const label=text(sheet,x,y+12,horizontal?String(i):'ABCDEFGHJKLMNPQR'[i-1],35,colour);
     label.setAttribute('text-anchor','middle');label.dataset.zone=far?opposite:side;
    }
   }
   previous=pos;
  }
 };
 axis(w,200,w-100,'top','bottom',true);
 axis(h,100,h-100,'left','right',false);
}
function dimensions(area,width,height,nx,nz,accent){
 const g=svg(area,'g',{stroke:accent,'stroke-width':1.4,fill:'none','data-dimensions':''});
 svg(g,'path',{d:'M0 -58V-6 M'+width+' -58V-6 M0 -50H'+width+' M-95 0H-5 M-95 '+height+'H-5 M-87 0V'+height});
 for(const [x,y] of [[0,-50],[width,-50],[-87,0],[-87,height]]){
  svg(g,'path',{d:'M'+(x-5)+' '+(y+5)+'l10 -10','stroke-width':3});
 }
 const horizontal=text(area,width/2,-62,'X = '+nx,16,accent);
 horizontal.setAttribute('text-anchor','middle');
 const vertical=text(area,0,0,'Z = '+nz,16,accent);
 vertical.setAttribute('text-anchor','middle');
 vertical.setAttribute('transform','translate(-99 '+height/2+') rotate(-90)');
}
// A rail points along the derived travel vector, not the mounting face.
function drawRail(cell,orientation,accent){
 const axis=['X','Y','Z'];
 let label='?';
 if(orientation<24){
  const {vector}=railDirection(orientation);
  const i=vector.findIndex(n=>n!==0);
  label=(vector[i]>0?'+':'-')+axis[i];
  const [dx,dy,dz]=vector;
  if(dy){
   svg(cell,'circle',{cx:60,cy:59,r:18,fill:'none',stroke:accent,'stroke-width':4});
   if(dy>0)svg(cell,'circle',{cx:60,cy:59,r:6,fill:accent});
   else svg(cell,'path',{d:'M50 49l20 20M50 69l20 -20',stroke:accent,'stroke-width':4});
  }else{
   const angle=Math.atan2(dz,dx)*180/Math.PI;
   svg(cell,'path',{d:'M-24 0H24M8 -13L24 0L8 13',transform:'translate(60 58) rotate('+angle+')',
    fill:'none',stroke:accent,'stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'});
  }
 }else text(cell,52,68,'?',32,ink);
 text(cell,82,24,label,18,accent,32).setAttribute('data-rail-direction',label);
}

// Keep the same grid origin on every occupied Y. Bucket actual cells only:
// a remote block must not generate hundreds of empty intermediate sheets.
function layerTiles(list,lo,X,Z,w,h){
 const width=Math.min(X,Math.floor((w-520)/176)-1);
 const height=Math.min(Z,Math.floor((h-835)/176)-1);
 const tiles=new Map();
 for(const b of list){
  const x=lo.x+width*Math.floor((b.position.x-lo.x)/width);
  const z=lo.z+height*Math.floor((b.position.z-lo.z)/height);
  const key=x+','+z;
  if(!tiles.has(key))tiles.set(key,{x,z,width,height,blocks:[]});
  tiles.get(key).blocks.push(b);
 }
 return [...tiles.values()].sort((a,b)=>a.z-b.z||a.x-b.x);
}
// Fixed scale within a project keeps occupied layers directly comparable.
function constructionPages(blocks,o,pages,w,h){
 if(!blocks.length)return;
 const types=new Map(),layers=new Map();
 const lo={x:Infinity,y:Infinity,z:Infinity},hi={x:-Infinity,y:-Infinity,z:-Infinity};
 for(const b of blocks){
  const {y}=b.position;
  if(!layers.has(y))layers.set(y,[]);
  layers.get(y).push(b);types.set(b.type,b);
  for(const k of ['x','y','z']){
   lo[k]=Math.min(lo[k],b.position[k]);hi[k]=Math.max(hi[k],b.position[k]);
  }
 }
 const X=hi.x-lo.x+1,Y=hi.y-lo.y+1,Z=hi.z-lo.z+1;
 const plot=(sheet,box)=>svg(sheet,'svg',{x:310,y:245,width:w-520,height:h-835,viewBox:box.join(' ')});
 const caption=(sheet,value,accent)=>text(sheet,238,h-535,value,25,accent,w-500);
 if(o.layers)for(const y of [...layers.keys()].sort((a,b)=>a-b)){
  const tiles=layerTiles(layers.get(y),lo,X,Z,w,h);
  tiles.forEach(({x:x0,z:z0,width:nx,height:nz,blocks:list},part)=>{
   const label='Layer Y = '+y+(tiles.length>1?'   ·   '+(part+1)+' / '+tiles.length:'');
   pages.push({cells:list,label,draw(sheet,accent){
    caption(sheet,'1 cell = 1 block   /   +X right, +Z down   /   +Y above, -Y below   /   '+list.length+' blocks   /   o = native orientation',accent);
    const area=plot(sheet,[-130,-100,120*nx+160,120*nz+130]);
    dimensions(area,nx*120,nz*120,nx,nz,accent);
    const grid=svg(area,'g',{'data-layer-grid':'',stroke:line,'stroke-width':1,fill:'none'});
    for(let i=0;i<=nx;i++)svg(grid,'path',{d:'M'+120*i+' 0V'+120*nz});
    for(let j=0;j<=nz;j++)svg(grid,'path',{d:'M0 '+120*j+'H'+120*nx});
    for(let i=0;i<nx;i++)text(area,120*i+60,-19,x0+i,19,accent,110).setAttribute('text-anchor','middle');
    for(let j=0;j<nz;j++)text(area,-10,120*j+68,z0+j,19,accent,67).setAttribute('text-anchor','end');
    for(const b of list){
     const cell=svg(area,'g',{'data-physical':b.id,transform:'translate('+120*(b.position.x-x0)+' '+120*(b.position.z-z0)+')'});
     svg(cell,'rect',{width:120,height:120,fill:'white',stroke:ink,'stroke-width':2});
     const rail=b.type===662;
     text(cell,9,24,blockReference(b),20,ink,rail?69:102);
     if(rail)drawRail(cell,b.orientation,accent);
     else symbolAt(cell,b.type,20,34,accent);
     text(cell,9,108,'#'+b.type+'  o'+b.orientation,16,ink,102);
    }
   }});
  });
 }
 if(o.iso)pages.push({label:'Isometric',draw(sheet,accent){
  caption(sheet,'X = '+X+'   ·   Y = '+Y+'   ·   Z = '+Z+' blocks     /     +X down-right, +Z down-left, +Y up',accent);
  const a=50*Math.sqrt(3),area=plot(sheet,[-Z*a-4,-100*Y-4,(X+Z)*a+8,(X+Z)*50+100*Y+8]);
  const depth=({position:p})=>p.x+p.y+p.z;
  for(const b of [...blocks].sort((a,b)=>depth(a)-depth(b))){
   const x=b.position.x-lo.x,y=b.position.y-lo.y,z=b.position.z-lo.z;
   const cube=svg(area,'g',{'data-cube':b.id,transform:'translate('+a*(x-z)+' '+(50*(x+z)-100*y)+')',stroke:ink,'stroke-width':2,'stroke-linejoin':'round'});
   svg(cube,'path',{d:'M0 0L'+a+' -50v100L0 100Z',fill:'#b1c6d6'});
   svg(cube,'path',{d:'M0 0L-'+a+' -50v100L0 100Z',fill:'#deebf4'});
   svg(cube,'path',{d:'M0 0L-'+a+' -50L0 -100L'+a+' -50Z',fill:'white'});
   const face=svg(cube,'g',{transform:'matrix(.866 .5 -.866 .5 0 -100)',stroke:'none'});
   text(face,5,55,blockReference(b),22,accent,90);
  }
 }});
 if(o.legend){
  const entries=[...types.keys()].sort((a,b)=>a-b),rows=Math.floor((h-820)/102);
  for(let i=0;i<entries.length;i+=rows)pages.push({label:'Symbol key',draw(sheet,accent){
   entries.slice(i,i+rows).forEach((type,j)=>{
    const row=svg(sheet,'g',{'data-legend-type':type,transform:'translate(320 '+(260+102*j)+')'});
    symbolAt(row,type,0,20,accent);
    text(row,155,53,'#'+type,30,accent);
    text(row,385,53,resolveBlockVisual(types.get(type)).name,32,ink,w-950);
    svg(row,'path',{d:'M0 89H'+(w-540),stroke:line,'stroke-width':1});
   });
  }});
 }
}
function symbolAt(parent,type,x,y,colour){
 const mark=svg(parent,'g',{transform:'translate('+x+' '+y+')',stroke:colour,color:colour,'stroke-width':2.4,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
 mark.innerHTML=schematicSymbol(type).markup;
}
function appendices(schedule,o,data,ref){
 const columns=[0,.18,.36,1];
 // Keep text readable on A4, including continuation rows across sheets.
 const table=(title,labels,stops,rows)=>{
  const lines=[];
  for(const row of rows){
   const parts=row.map((value,i)=>{
    const width=Math.floor(85*(stops[i+1]-stops[i]));
    const chars=Array.from(String(value));
    const cells=[];
    for(let j=0;j<chars.length;j+=width)cells.push(chars.slice(j,j+width).join(''));
    return cells;
   });
   for(let j=0;j<Math.max(...parts.map(cells=>cells.length));j++)lines.push(parts.map(cells=>cells[j]??''));
  }
  schedule(title,labels,stops,lines);
 };
 if(o.history)table('Revision history',['REV.','DATE','AUTHOR','CHANGE'],[0,.12,.32,.52,1],
  data.revisions.map(r=>[r.revision,r.date,r.author,r.summary]));
 if(o.report){
  const {cycle,trace,analysis}=o.forecast;
  const rows=[['Model','Logic','Generated forecast · no native game qualification'],['Result',cycle.status,cycle.reason],['Events',cycle.steps,cycle.timeUnit]];
  if(cycle.status==='cycle'){
   rows.push(['Startup',cycle.transientSteps,'steps'],['Period',cycle.periodSteps,
    cycle.periodTicks===null?'steps · untimed rail contacts':'steps · '+cycle.periodTicks+' ticks']);
  }
  for(const [id,value] of o.overrides)rows.push(['Input',ref.get(id),JSON.stringify(value.text??value.active)]);
  for(const item of analysis.diagnostics)rows.push([item.severity,item.code,technical(document,item)]);
  const changes=new Map();
  for(const e of trace){
   if(!changes.has(e.blockId))changes.set(e.blockId,{count:0,last:e});
   const row=changes.get(e.blockId);row.count++;row.last=e;
  }
  for(const [id,{count,last}] of changes)rows.push([ref.get(id),count+' events','Last event #'+last.event+' · '+(last.after.active?'ON':'OFF')]);
  table('Simulation',['ITEM','VALUE','DETAILS'],columns,rows);
 }
 if(o.results){
  const rows=[];
  for(const test of o.campaign){
   if(test.error){rows.push([test.name,'error',technical(document,{message:test.error})]);continue;}
   rows.push([test.name,test.status,technical(document,{message:test.blockedReason??''})]);
   for(const a of test.assertions){
    const value=a.actual===null?'unavailable':JSON.stringify(Object.fromEntries(Object.keys(a.expected).map(key=>[key,a.actual[key]])));
    rows.push([a.id,a.status,ref.get(a.blockId)+' @ '+a.at+' ticks · expected '+JSON.stringify(a.expected)+' · actual '+value]);
   }
   for(const a of test.invariants)rows.push([a.id,a.status,a.blockIds.map(id=>ref.get(id)).join(' + ')+' · mutually exclusive']);
  }
  table('Scenario results',['TEST','STATUS','DETAILS'],columns,rows);
 }
}
function needsIndex(doc,edges){
 return edges.length>300||doc.blockCount>5000;
}

export function drawingSheets(doc,o,source,plan=planCode(doc)){
 const [w,h]=paper(o).map(n=>n*10);
 const data=doc.readOnly(),edges=doc.getEdges(),pages=[];
 const ref=new Map(data.blocks.map(b=>[b.id,blockReference(b)]));
 const schedule=(label,headers,columns,rows)=>{
  const count=Math.floor((h-815)/54);
  for(let i=0;i<rows.length;i+=count)pages.push({label,headers,columns,rows:rows.slice(i,i+count)});
 };
 pages.push({label:'Schematic'});
 const byId=new Map(data.blocks.map(b=>[b.id,b]));
 const detailed=needsIndex(doc,edges);
 const details=detailed?wiringPages(edges,w,h):[];
 if(!detailed)source??=exportSchematicSvg(doc);
 for(const page of details)pages.push(page);
 // Keep the index and point-to-point sheets at stable numbers. Build the full
 // geometry only when that sheet is requested, independently of screen filters.
 if(detailed&&o.overview)pages.push({label:'Network overview',overview:true});
 if(o.layers||o.iso||o.legend)constructionPages(data.blocks,o,pages,w,h);
 if(o.bom)schedule('Bill of materials',['TYPE','BLOCK','QTY','REFERENCES'],[0,.104,.38,.45,1],parts(data.blocks));
 const layerSheets=new Map();
 pages.forEach((page,i)=>{if(page.cells)for(const block of page.cells)layerSheets.set(block.id,i+1);});
 const endpoint=id=>{
  const name=ref.get(id)??'External';
  return id&&layerSheets.has(id)?name+' / S'+layerSheets.get(id):name;
 };
 if(o.links)schedule('Connections',['LINK','CONTROLLER','X, Y, Z','TARGET','X, Y, Z'],[0,.14,.36,.57,.79,1],
  edges.map(e=>[e.id,endpoint(e.controllerId),point(e.controller),endpoint(e.targetId),point(e.target)]));
 appendices(schedule,o,data,ref);
 function render(page,index){
  const sheet=svg(null,'svg',{'data-sheet':index+1,viewBox:'0 0 '+w+' '+h,width:w/10+'mm',height:h/10+'mm'});
  const rect=(x,y,width,height,fill,stroke)=>svg(sheet,'rect',{x,y,width,height,fill,stroke,'stroke-width':2});
  rect(0,0,w,h,'white','none');
  const frame=rect(200,100,w-300,h-200,'none',ink);
  frame.dataset.frame='';frame.setAttribute('stroke-width',o.weight??7);
  const accent=o.mono?ink:blue,tint=o.mono?'#eeeeee':'#eaf1f6';
  text(sheet,238,172,page.label,41,ink);
  text(sheet,w-690,166,data.blocks.length+' BLOCKS     /     '+edges.length+' LINKS',23,accent);
  rect(200,208,w-300,2,accent,'none');
  if(page.edges)drawWiring(sheet,page,w,h,byId,layerSheets,accent,o.mono,{svg,text,ink,line,tint});
  else if(page.draw)page.draw(sheet,accent);
  else if(index===0&&detailed){
   text(sheet,310,410,o.title||data.name,55,ink,w-600);
   text(sheet,310,494,o.overview?'Network overview   ·   Zoom in on the vector PDF to follow routes.':'Detailed schematic is limited to 300 links and 5000 blocks on one sheet.',29,accent,w-600);
   text(sheet,310,580,'Controller → target    ·    One row per stored link',32,ink,w-600);
   const sections=new Map();
   pages.forEach((item,i)=>{
    const label=item.edges?'Wiring':item.cells?'Layer plans':item.label;
    if(!sections.has(label))sections.set(label,{start:i+1});
    sections.get(label).end=i+1;
   });
   let y=675;
   for(const [label,{start,end}] of sections){
    rect(310,y,w-590,61,tint,'none');
    text(sheet,330,y+41,label,30,ink,w-1130);
    text(sheet,w-300,y+41,'S'+start+(end===start?'':'–S'+end),28,accent,470).setAttribute('text-anchor','end');
    y+=72;
   }
   text(sheet,310,h-535,'X, Y, Z = StarMade coordinates    ·    EXT = external endpoint',25,accent,w-610);
  }else if(index===0||page.overview){
   text(sheet,238,h-535,'Controller → target    ·    Crossings do not connect',25,accent,w-500);
   const drawing=page.overview?network({document:doc,edges,byId},true).svg('all'):source;
   const plot=paperDiagram(drawing,o.mono,o.screen&&!o.mono);
   for(const [k,v] of Object.entries({x:310,y:245,width:w-520,height:h-835}))plot.setAttribute(k,v);
   sheet.append(plot);
  }else{
   if(o.layers&&page.label==='Connections')text(sheet,238,h-535,'S = layer sheet number',25,accent);
   const width=w-540;
   const row=(cells,y,header)=>{
    rectForRow(y,header);
    const g=svg(sheet,'g',{});
    if(!header&&page.label==='Connections')g.dataset.linkRow=cells[0];
    cells.forEach((value,i)=>text(g,335+width*page.columns[i],y+36,value,header?23:26,header?'white':ink,width*(page.columns[i+1]-page.columns[i])-30));
   };
   function rectForRow(y,header){
    if(header)rect(320,y,width,54,accent,'none');
    else{
     if((y-276)%108===0)rect(320,y,width,54,tint,'none');
     rect(320,y+53,width,1,line,'none');
    }
   }
   row(page.headers,222,true);
   page.rows.forEach((cells,i)=>row(cells,276+i*54,false));
  }

  // ISO 7200 field families. The 180 x 40 mm block stays fixed at every paper size.
  const title=svg(sheet,'g',{'data-title-block':'',transform:'translate('+(w-1900)+' '+(h-500)+')'});
  svg(title,'rect',{width:1800,height:400,fill:'white',stroke:ink,'stroke-width':5});
  const cell=(x,y,width,height,label,value,size=31)=>{
   svg(title,'rect',{'data-field':label,x,y,width,height,fill:label==='TITLE'?tint:'none',stroke:ink,'stroke-width':2});
   text(title,x+13,y+27,label,20,accent,width-26);
   text(title,x+13,y+height-16,value||'—',size,ink,width-26);
  };
  const left=plan.url?400:0;
  if(plan.url){
   const link=svg(title,'a',{href:plan.url,target:'_blank',rel:'noopener noreferrer','data-project-qr':''});
   const grid=svg(link,'svg',{x:10,y:10,width:380,height:380,viewBox:'-4 -4 '+(plan.size+8)+' '+(plan.size+8)});
   svg(grid,'rect',{x:-4,y:-4,width:plan.size+8,height:plan.size+8,fill:'white'});
   svg(grid,'path',{d:plan.path,fill:'black','shape-rendering':'crispEdges'});
  }
  const span=['30','38','46'].includes(o.column)?Number(o.column)*10:480-left/3,mid=left+span;
  svg(title,'rect',{x:left,width:span,height:130,fill:ink});
  if(o.brand?.trim()){
   text(title,left+span/2,80,o.brand.trim(),42,'white',span-36).setAttribute('text-anchor','middle');
  }else{
   const logo=document.querySelector('.brand-mark').cloneNode(true);
   logo.removeAttribute('class');
   for(const [name,value] of Object.entries({x:left+10,y:7,width:span-20,height:116}))logo.setAttribute(name,value);
   title.append(logo);
  }
  cell(mid,0,1330-mid,130,'TITLE',o.title,44);
  cell(1330,0,470,130,'DOCUMENT TYPE',page.label,32);
  cell(left,130,span,90,'OWNER',o.owner);
  cell(mid,130,1330-mid,90,'DRAWING NO.',o.number,36);
  cell(1330,130,260,90,'STATUS',o.status);
  cell(1590,130,210,90,'REV.',o.revision);
  cell(left,220,span,90,'DRAWN BY',o.author);
  const half=(1330-mid)/2;
  cell(mid,220,half,90,'CHECKED BY',o.checked);
  cell(mid+half,220,half,90,'APPROVED BY',o.approved);
  cell(1330,220,470,90,'ISSUE DATE',o.date);
  const custom=o.caption?.trim();
  const third=(1330-left)/(custom?4:3);
  cell(left,310,third,90,'SCALE','NTS');
  cell(left+third,310,third,90,'FORMAT',o.paper);
  cell(left+2*third,310,third,90,'LANGUAGE','EN');
  if(custom)cell(left+3*third,310,third,90,custom,o['caption-value']);
  cell(1330,310,470,90,'SHEET',(index+1)+' / '+pages.length);
  if(o.frame!=='plain')drawZones(sheet,w,h,ink,o.frame==='centres');
  if(o.mono){
   for(const node of sheet.querySelectorAll('[fill],[stroke],[color]')){
    for(const attr of ['fill','stroke','color']){
     const value=node.getAttribute(attr);
     if(!/^#[a-f0-9]{6}$/i.test(value))continue;
     const [r,g,b]=value.slice(1).match(/../g).map(v=>parseInt(v,16));
     const grey=Math.round(.299*r+.587*g+.114*b);
     node.setAttribute(attr,'rgb('+[grey,grey,grey].join(',')+')');
    }
   }
  }
  return sheet;
 }
 // Build one sheet on demand. A large preview must not retain every SVG node.
 const sheets=[];
 pages.forEach((page,index)=>Object.defineProperty(sheets,index,{enumerable:true,get:()=>render(page,index)}));
 return sheets;
}

/** Standalone PDF 1.4 with one opaque DCT image per page. Offsets count encoded bytes. */
export function pdfFile(images,width,height,px,py,plan){
 const chunks=[],offsets=[],encoder=new TextEncoder();
 let length=0;
 function write(value){
  const bytes=typeof value==='string'?encoder.encode(value):value;
  chunks.push(bytes);length+=bytes.length;
 }
 function start(id){offsets[id]=length;write(id+' 0 obj\n');}
 const w=(width*72/25.4).toFixed(3),h=(height*72/25.4).toFixed(3);
 write('%PDF-1.4\n%âãÏÓ\n');
 const id=3+images.length*3;
 const names=plan?' /Names << /EmbeddedFiles << /Names [(project.smlogic.json) '+id+' 0 R] >> >>':'';
 const rect=[width-189,11,width-151,49].map(mm=>(mm*72/25.4).toFixed(3)).join(' ');
 const link=plan?.url?' /Annots [<< /Type /Annot /Subtype /Link /Rect ['+rect+'] /Border [0 0 0] /A << /S /URI /URI ('+plan.url+') >> >>]':'';
 start(1);write('<< /Type /Catalog /Pages 2 0 R'+names+' >>\nendobj\n');
 start(2);write('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>\nendobj\n');
 images.forEach((bytes,i)=>{
  const n=3+i*3;
  start(n);
  write('<< /Type /Page /Parent 2 0 R'+link+' /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Im '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>\nendobj\n');
  start(n+1);write('<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Width '+px+' /Height '+py+' /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');
  write(bytes);write('\nendstream\nendobj\n');
  const op='q '+w+' 0 0 '+h+' 0 0 cm /Im Do Q\n';
  start(n+2);write('<< /Length '+op.length+' >>\nstream\n'+op+'endstream\nendobj\n');
 });
 if(plan){
  start(id);write('<< /Type /Filespec /F (project.smlogic.json) /EF << /F '+(id+1)+' 0 R >> >>\nendobj\n');
  start(id+1);write('<< '+attachment+plan.bytes.length+' >>\nstream\n');
  write(plan.bytes);write('\nendstream\nendobj\n');
 }
 const xref=length;
 write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(const offset of offsets.slice(1))write(String(offset).padStart(10,'0')+' 00000 n \n');
 write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}

async function encode(sheets,options,signal,plan){
 const [w,h]=paper(options),canvas=document.createElement('canvas');
 canvas.width=Math.round(w*300/25.4);canvas.height=Math.round(h*300/25.4);
 const ctx=canvas.getContext('2d'),images=[];
 for(const sheet of sheets){
  $('info').textContent=translate(document,'Preparing PDF')+' · '+(images.length+1)+' / '+sheets.length;
  const copy=sheet.cloneNode(true);
  copy.setAttribute('width',canvas.width);copy.setAttribute('height',canvas.height);
  const xml=new window.XMLSerializer().serializeToString(copy);
  const image=new window.Image();
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);
  await image.decode();
  signal.throwIfAborted();
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.97));
  images.push(new Uint8Array(await blob.arrayBuffer()));
  signal.throwIfAborted();
 }
 return pdfFile(images,w,h,canvas.width,canvas.height,plan);
}

export function installDrawing(host){
 const dialog=$('dialog'),storage='sml.drawing.v1';
 let sheets,doc,source,index,task,plan,forecast,campaign;
 const fields=[...Object.keys(layoutDefaults),'owner','status','approved','checked','title','number','author','revision','date','paper','orientation'];
 const checks=['mono','links','bom','overview','layers','iso','legend','free','screen','history','report','results'];
 function options(){
  return Object.fromEntries([...fields.map(k=>[k,$(k).value]),...checks.map(k=>[k,$(k).checked])]);
 }
 function show(){
  $('preview').replaceChildren(sheets[index]);
  $('prev').disabled=!index;$('next').disabled=index===sheets.length-1;
  $('jump').hidden=sheets.length<6;
  $('jump').max=String(sheets.length);$('jump').value=String(index+1);
  $('info').textContent=(index+1)+' / '+sheets.length;
 }
 function refresh(){
  $('free').disabled=$('paper').value==='A4';
  $('screen').disabled=$('mono').checked;
  $('orientation').disabled=!$('free').disabled&&!$('free').checked;
  if($('orientation').disabled)$('orientation').value='landscape';
  sheets=drawingSheets(doc,{...options(),forecast,campaign,overrides:host.overrides()},source,plan);
  index=0;show();
 }
 const loadTemplates=installTemplates($,options,refresh);
 for(const key of [...fields,...checks])$(key).oninput=refresh;
 $('paper').oninput=()=>{
  if(!$('free').checked)$('orientation').value=$('paper').value==='A4'?'portrait':'landscape';
  refresh();
 };
 $('jump').onchange=()=>{
  index=Math.max(0,Math.min(sheets.length-1,Math.floor(Number($('jump').value))-1));show();
 };
 $('next').onclick=()=>{index++;show();};
 $('prev').onclick=()=>{index--;show();};
 $('close').onclick=()=>{task?.abort();dialog.close();};
 dialog.oncancel=()=>task?.abort();
 $('defaults').onclick=()=>{
  try{window.localStorage.setItem(storage,JSON.stringify(drawingDefaults(options())));$('info').textContent=translate(document,'Defaults saved');}
  catch{$('info').textContent=translate(document,'Storage unavailable');}
 };
 $('svg').onclick=()=>{
  const xml=new window.XMLSerializer().serializeToString(sheets[index]);
  host.save(new Blob([xml],{type:'image/svg+xml'}),'sheet-'+(index+1)+'.svg');
 };
 $('print').onclick=()=>{
  const root=document.createElement('div');
  root.id='drawing-print-root';
  root.dataset.paper=options().paper+'-'+options().orientation;
  // Chromium omits SVG anchors from printed PDFs. Overlay the exact QR
  // rectangle with an HTML link so printing creates a PDF annotation.
  for(const sheet of sheets){
   const page=document.createElement('div'),copy=sheet.cloneNode(true);
   page.append(copy);
   if(plan.url){
    const qr=copy.querySelector('[data-project-qr]');
    qr.replaceWith(...qr.childNodes);
    const link=document.createElement('a');
    // A fragment on the current page becomes an internal PDF destination
    // in Chromium. Alternate the query so the project remains a URI.
    link.href=window.location.search?plan.url:plan.url.replace('#','?open=plan#');
    link.setAttribute('aria-label',translate(document,'Open project in Logic'));
    page.append(link);
   }
   root.append(page);
  }
  document.body.append(root);
  try{window.print();}finally{root.remove();}
 };
 $('save').onclick=()=>savePdf(false);
 $('vector').onclick=()=>savePdf(true);
 async function savePdf(vector){
  const job=task=new AbortController();
  $('controls').disabled=true;
  try{
   const total=sheets.length;
   const blob=vector?await vectorExport(sheets,paper(options()),job.signal,plan,
    n=>{$('info').textContent=translate(document,'Preparing PDF')+' · '+n+' / '+total;}):await encode(sheets,options(),job.signal,plan);
   job.signal.throwIfAborted();
   host.save(blob);
   $('info').textContent=translate(document,'PDF ready');
  }catch(error){if(!job.signal.aborted)$('info').textContent=translate(document,'PDF failed · try Print');}
  finally{if(task===job){task=null;$('controls').disabled=false;}}
 };
 function projectCode(code){
  plan=code;
  $('privacy').textContent=plan.url?translate(document,'QR and PDF include the project, revisions and display text.'):translate(document,'Too large for one QR. Download PDF to include the editable project. Printed sheets cannot restore it.');
 }
 function availability(){
  $('history').disabled=!doc.readOnly().revisions?.length;
  $('results').disabled=!campaign.length;
  forecast=host.forecast();
  $('report').disabled=!forecast?.cycle||forecast.cycle.status==='running';
  $('refresh-report').hidden=!$('report').disabled;
  $('availability').textContent=[$('report').disabled?translate(document,'Signal pending.'):'',!campaign.length?translate(document,'Run a scenario on this circuit to include results.'):''].join(' ').trim();
 }
 $('annex').ontoggle=availability;
 $('refresh-report').onclick=availability;
 $('issue').onclick=()=>{
  const {revision,date,number,author}=options();
  const entry={revision:revision.trim(),date,number,author,summary:$('change').value.trim()};
  try{
   const next=doc.snapshot();
   (next.revisions??=[]).push(entry);
   const revised=new LogicDocument(next);
   const code=planCode(revised);
   host.edit('Record drawing revision',()=>revised);
   doc=revised;projectCode(code);availability();$('history').checked=true;$('change').value='';refresh();
  }catch(error){$('info').textContent=technical(document,error);}
 };
 document.getElementById('drawing').onclick=()=>{
  doc=host.document();
  try{
   source=host.source(doc);projectCode(planCode(doc));
   $('overview').parentElement.hidden=!needsIndex(doc,doc.getEdges());
   campaign=host.results();availability();$('change').value='';
  }catch(error){host.report(technical(document,error),true);return;}
  let preset;
  try{preset=JSON.parse(window.localStorage.getItem(storage));}catch{preset=null;}
  const last=doc.readOnly().revisions?.at(-1);
  const values={status:'Draft',checked:'',approved:'',title:doc.readOnly().name,number:last?.number??'',revision:last?.revision??'A',date:new Date().toLocaleDateString('sv-SE'),...last};
  for(const k of fields)$(k).value=values[k]??$(k).defaultValue;
  for(const k of checks)$(k).checked=$(k).defaultChecked;
  loadTemplates(preset??{});
  if(!$('paper').value)$('paper').value='A4';
  if(!$('orientation').value)$('orientation').value='portrait';
  $('controls').disabled=false;refresh();dialog.showModal();
 };
}
