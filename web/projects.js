/** @fileoverview Browser-local recovery, revision history and project library. */
import {technical,translate} from './language.js';
import {icon} from './interface-icons.js';
import {network} from './network.js';
import {writeProject,readProject,exportSchematicSvg,LogicDocument} from '/src/index.js';

import {blockReference} from '/src/visual/BlockReference.js';

const prefix='sml.projects.v1.';
// Compare topology by stable endpoint identity, independently of cable geometry.
function links(doc){
  const result=new Map();
  function end(id,point){
    return id?[id,blockReference(doc.block(id))]:[[point.x,point.y,point.z],'External ('+[point.x,point.y,point.z].join(', ')+')'];
  }
  for(const e of doc.getEdges()){
    const [a,source]=end(e.controllerId,e.controller),[b,target]=end(e.targetId,e.target);
    const key=JSON.stringify([a,b]);
    const entry=result.get(key)??{text:source+' → '+target,ids:[]};
    entry.ids.push(e.id);result.set(key,entry);
  }
  return result;
}
const fields=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])]
  .filter(key=>JSON.stringify(a[key])!==JSON.stringify(b[key]));
const value=x=>JSON.stringify(x)??'—';
export function difference(current,other,tr=key=>key){
  const before=other.readOnly(),after=current.readOnly(),details=[];
  const byId=new Map(before.blocks.map(b=>[b.id,b]));
  const marks=()=>({blocks:new Map(),links:new Set()});
  const prior=marks(),present=marks();
  let added=0,changed=0;
  for(const block of after.blocks){
    const id=block.id,old=byId.get(id),ref=blockReference(block);
    if(!old){present.blocks.set(id,'added');added++;details.push({id,text:'+ '+ref+' #'+block.type});}
    else{
      const keys=fields(old,block);
      if(keys.length){
        prior.blocks.set(id,'changed');present.blocks.set(id,'changed');
        changed++;
        details.push({id,text:ref+' · '+keys.map(k=>k+' '+value(old[k])+' → '+value(block[k])).join(' · ')});
      }
    }
    byId.delete(id);
  }
  for(const id of byId.keys())prior.blocks.set(id,'removed');
  for(const block of byId.values())details.push({text:'− '+blockReference(block)+' #'+block.type});
  const lines=[added+' '+tr('added'),byId.size+' '+tr('removed'),changed+' '+tr('changed')];
  const changedKeys=fields(before,after);
  const sections=changedKeys.filter(k=>!['blocks','connections'].includes(k));
  for(const key of sections){
    lines.push(key);
    details.push({text:key+' · '+value(before[key])+' → '+value(after[key])});
  }
  const old=links(other),now=links(current),start=details.length;
  for(const [left,right,sign,side] of [[old,now,'− ',prior],[now,old,'+ ',present]]){
    for(const [key,item] of left){
      // A regenerated edge id alone is not a topology change. Preserve
      // matching ids first so the highlighted duplicate is the right one.
      const peers=new Set(right.get(key)?.ids);
      const count=item.ids.length-peers.size;
      if(count<=0)continue;
      for(const id of item.ids.filter(id=>!peers.has(id)).slice(0,count)){
        side.links.add(id);details.push({text:sign+item.text});
      }
    }
  }
  if(details.length!==start)lines.push((details.length-start)+' '+tr('link changes'));
  else if(changedKeys.includes('connections'))lines.push(tr('connection records'));
  return {summary:lines.join(' · '),details,before:prior,after:present};
}

// Compare expanded copies so that a folded group cannot hide a change.
export function revisionSvg(doc){
  const edges=doc.getEdges();
  if(edges.length>300||doc.blockCount>5000){
    const byId=new Map(doc.readOnly().blocks.map(b=>[b.id,b]));
    return network({byId,edges},true).svg('all',null);
  }
  const data=doc.snapshot();
  delete data.groups;
  return exportSchematicSvg(new LogicDocument(data));
}

function comparisonViewer($){
  const dialog=$('comparison'),before=$('comparison-before'),after=$('comparison-after');
  const panels=[before,after];
  let scale;
  function zoom(n){
    scale=n;
    for(const pane of panels){
      pane.firstChild.style.width=pane.firstChild.style.height=n+'%';
    }
    $('comparison-in').disabled=n>=800;
    $('comparison-out').disabled=n<=100;
  }
  $('comparison-in').onclick=()=>zoom(scale+50);
  $('comparison-out').onclick=()=>zoom(scale-50);
  $('comparison-close').onclick=()=>dialog.close();
  dialog.onclose=()=>{before.replaceChildren();after.replaceChildren();};
  for(const [a,b] of [[before,after],[after,before]])a.onscroll=()=>{
    b.scrollLeft=a.scrollLeft;b.scrollTop=a.scrollTop;
  };
  function draw(panel,doc,marks,kind){
    panel.innerHTML=revisionSvg(doc);
    for(const node of panel.querySelectorAll('[tabindex]'))node.removeAttribute('tabindex');
    for(const node of panel.querySelectorAll('[data-block-id]')){
      const change=marks.blocks.get(node.dataset.blockId);
      if(change)node.dataset.change=change;
    }
    for(const node of panel.querySelectorAll('[data-edge-id],[data-routing-error]')){
      if(marks.links.has(node.dataset.edgeId||node.dataset.routingError))node.dataset.change=kind;
    }
    return panel.firstChild.getAttribute('viewBox').split(' ').map(Number);
  }
  return (old,current,title,diff)=>{
    $('comparison-from').textContent=title;
    $('comparison-to').textContent=current.name;
    const [x,y,w,h]=draw(before,old,diff.before,'removed');
    const [u,v,a,b]=draw(after,current,diff.after,'added');
    const left=Math.min(x,u),top=Math.min(y,v);
    for(const panel of panels){
      panel.firstChild.setAttribute('viewBox',[left,top,Math.max(x+w,u+a)-left,Math.max(y+h,v+b)-top].join(' '));
      panel.scrollLeft=panel.scrollTop=0;
    }
    zoom(100);dialog.showModal();
  };
}

export function projectLibrary(win,host){
  const $=id=>win.document.getElementById(id),tr=key=>translate(win.document,key);
  const dialog=$('projects-dialog'),list=$('project-records'),message=$('revision-summary');
  let timer,draft=null,pending=null;
  const copies=new Map();
  function state(label){
    $('local-state').classList.toggle('failed',label==='Local save failed');
    host.local(label);
  }
  function forget(key){
    win.localStorage.removeItem(prefix+key);
    copies.delete(key);
    if(key===draft)state('');
  }
  function guarded(action){
    try{action();}catch(error){
      const text=tr('Local project storage unavailable')+' · '+technical(win.document,error);
      message.textContent=text;host.status(text);
    }
  }
  function save(key,title,doc){
    win.localStorage.setItem(prefix+key,JSON.stringify({title,time:Date.now(),content:writeProject(doc)}));
  }
  // A variant is a persistent baseline. Its tab starts with a separate undo stack.
  $('save-variant').onclick=()=>{
    const field=$('save-as-name'),name=field.value.trim();
    if(!name){field.focus();return;}
    const variant=host.current().rename(name);
    try{save('library-'+win.crypto.randomUUID(),name,variant);}
    catch(error){$('variant-error').textContent=tr('Local project storage unavailable')+' · '+technical(win.document,error);return;}
    $('save-as-dialog').close();
    host.tab(variant);
  };
  function flush(){
    win.clearTimeout(timer);
    if(!pending)return;
    guarded(()=>{
      draft??='draft-'+win.crypto.randomUUID();
      save(draft,'Recovery · '+pending.name,pending);
      copies.set(draft,new WeakRef(pending));
      state('Saved locally');
      pending=null;
    });
    if(pending)state('Local save failed');
  }
  function track(session){
    win.clearTimeout(timer);
    pending=session.dirty?session.document:null;
    if(pending){
      if(copies.get(draft)?.deref()===pending){
        pending=null;state('Saved locally');
      }else{
        state('Saving locally');timer=win.setTimeout(flush,800);
      }
    }
    else if(draft){
      guarded(()=>forget(draft));state('');
      draft=null;
    }else state('');
  }
  function reset(next=null){
    flush();const previous=draft;pending=null;draft=next;return previous;
  }
  const query=$('project-query'),kind=$('project-kind'),details=$('revision-details');
  const drawings=comparisonViewer($);
  function compare(doc,title){
    const current=host.current(),diff=difference(current,doc,tr);
    $('compare-drawings').hidden=false;
    $('compare-drawings').onclick=()=>drawings(doc,current,title,diff);
    message.textContent=diff.summary;
    details.replaceChildren();
    const heading=win.document.createElement('p');
    heading.textContent=title+' → '+host.current().name+' · '+tr('matched by project IDs');
    details.append(heading);
    for(const {text,id} of diff.details){
      const row=win.document.createElement(id?'button':'div');
      row.textContent=text;
      if(id)row.onclick=()=>{dialog.close();host.focus(id);};
      details.append(row);
    }
    details.scrollTop=0;
  }
  const category=$('project-category'),picker=$('category-dialog'),input=$('category-name');
  const element=tag=>win.document.createElement(tag);
  const option=(name,value)=>{const item=element('option');item.textContent=name;item.value=value;return item;};
  // Isometric projection of physical cells. Bound SVG complexity independently of project size.
  function thumbnail(blocks){
    const svg=win.document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','project-thumb');svg.setAttribute('aria-hidden','true');
    if(!blocks.length)return svg;
    const points=blocks.map(({position:{x,y,z}})=>[x-z,(x+z)*.5-y]);
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(const [x,y] of points){
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
    }
    const scale=Math.min(108/(right-left+2),60/(bottom-top+2));
    const cells=new Set();
    for(const [x,y] of points)cells.add(Math.round(60+(x-(left+right)/2)*scale)+','+Math.round(36+(y-(top+bottom)/2)*scale));
    const r=Math.max(1,scale*.91);
    svg.setAttribute('viewBox','0 0 120 72');
    for(const [offset,colour] of [[r*.45,'#2d5985'],[0,'#80baf1']]){
      const path=win.document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('transform','translate(0 '+offset+')');
      path.setAttribute('fill',colour);path.setAttribute('fill-rule','nonzero');
      path.setAttribute('d',Array.from(cells,point=>'M'+point+'m-'+r+' 0l'+r+' -'+r/2+' '+r+' '+r/2+' -'+r+' '+r/2+'Z').join(''));
      svg.append(path);
    }
    return svg;
  }
  function describe(root,doc,title,extra,full){
    const {blocks,info}=doc.readOnly(),label=element('span');
    label.textContent=title;
    function line(text){const node=element('small');node.textContent=text;label.append(node);}
    line(doc.blockCount+' '+tr('blocks')+' · '+doc.getEdges().length+' '+tr('links')+extra);
    if(info){
      line([info.author,info.version].filter(Boolean).join(' · '));
      if(full)line(info.description);
    }
    root.replaceChildren(thumbnail(blocks),label);
  }
  function filter(){
    $('compare-drawings').hidden=true;$('compare-drawings').onclick=null;
    details.replaceChildren();message.textContent='';
    for(const row of list.children){
      const match=kind.value==='favourite'?row.dataset.starred==='true':!kind.value||kind.value===row.dataset.kind;
      row.hidden=!(match&&(!category.value||category.value===row.dataset.category)&&row.dataset.search.includes(query.value.trim().toLowerCase()));
    }
    $('project-empty').hidden=Array.from(list.children).some(row=>!row.hidden);
  }
  query.oninput=kind.onchange=category.onchange=filter;
  $('category-cancel').onclick=()=>picker.close();
  $('home-settings').onclick=()=>{dialog.close();$('project-settings').click();};
  function render(keep=false){
    $('compare-drawings').hidden=true;
    $('compare-drawings').onclick=null;
    details.replaceChildren();
    if(!keep)query.value=kind.value=category.value='';
    $('save-part').disabled=!host.hasSelection();
    describe($('home-current'),host.current(),host.current().name,'',true);
    list.replaceChildren();message.textContent='';$('project-empty').hidden=false;
    guarded(()=>{
      const records=[],names=new Set();
      let unreadable=false;
      for(const key of Object.keys(win.localStorage).filter(key=>key.startsWith(prefix))){
        try{
          const data=JSON.parse(win.localStorage.getItem(key));
          const doc=readProject(data.content);
          const group=typeof data.category==='string'?data.category:'';
          if(group)names.add(group);
          records.push({key,data,doc,group});
        }catch{unreadable=true;}
      }
      const selected=category.value,groups=[...names].sort();
      category.replaceChildren(option(tr('All categories'),''),...groups.map(name=>option(name,name)));
      if(names.has(selected))category.value=selected;
      $('category-options').replaceChildren(...groups.map(name=>option(name,name)));
      records.sort((a,b)=>b.data.time-a.data.time);
      for(const {key,data,doc,group} of records){
        const {time}=data,starred=data.starred===true;
        const row=element('div');
        const type=key.slice(prefix.length).split('-')[0];
        const title=type==='draft'?tr('Recovery')+' · '+doc.name:type==='recent'?tr('Recent')+' · '+doc.name:data.title;
        row.dataset.kind=type;row.dataset.record=key;row.dataset.category=group;row.dataset.starred=String(starred);
        row.dataset.search=[title,doc.name,group,...Object.values(doc.readOnly().info??{})].join(' ').toLowerCase();
        describe(row,doc,title,' · '+new Date(time).toLocaleString()+(group?' · '+group:''),false);
        function action(name,text,fn,symbol){
          const button=element('button');text=tr(text);
          button.dataset[name]='';button.onclick=fn;
          if(symbol){
            button.title=text;button.setAttribute('aria-label',text+' · '+title);
            button.append(icon(win.document,symbol));
          }else button.textContent=text;
          row.append(button);return button;
        }
        function classify(change){
          guarded(()=>{
            const temporary=type==='draft'||type==='recent';
            const target=temporary?prefix+'library-'+win.crypto.randomUUID():key;
            const updated=temporary?{...data,title:doc.name,time:Date.now()}:data;
            win.localStorage.setItem(target,JSON.stringify({...updated,...change}));
            render(true);
            const updatedRow=Array.from(list.children).find(item=>item.dataset.record===target);
            if(updatedRow.hidden)query.focus();
            else updatedRow.querySelector('starred' in change?'[data-favourite]':'[data-classify]').focus();
          });
        }
        action('favourite',starred?'Remove from favourites':'Add to favourites',()=>classify({starred:!starred}),'star').setAttribute('aria-pressed',String(starred));
        action('classify','Set category',()=>{
          input.value=group;
          $('category-form').onsubmit=event=>{
            event.preventDefault();picker.close();classify({category:input.value.trim()});
          };
          picker.showModal();
        },'bookmark');
        if(type==='part')action('insertPart','Insert…',()=>{dialog.close();host.insert(doc,title);});
        action('compare','Compare',()=>compare(doc,title));
        action('tab','New tab',()=>{dialog.close();host.tab(doc);});
        action('restore','Open',()=>{if(host.open(doc))dialog.close();});
        action('delete','Delete',()=>{if(win.confirm(tr('Delete this local copy?')))guarded(()=>{forget(key.slice(prefix.length));render(true);query.focus();});},'trash');
        list.append(row);
      }
      filter();
      if(unreadable)message.textContent=tr('Unreadable local entry. Other projects remain available.');
    });
  }
  for(const [id,target] of [['home-open','open-project'],['home-preview','preview-template'],['home-blank','new-tab']]){
    $(id).onclick=()=>{dialog.close();$(target).click();};
  }
  $('home-clock').onclick=()=>{dialog.close();host.tab(host.clock());};
  $('home-demo').onclick=()=>{dialog.close();host.tab(host.demo());};
  $('project-home').onclick=$('projects').onclick=()=>{flush();render();dialog.showModal();};
  $('projects-close').onclick=()=>dialog.close();
  $('save-part').onclick=()=>guarded(()=>{
    const title=$('snapshot-title').value.trim();
    if(!title){message.textContent=tr('Name this subcircuit first.');return;}
    const part=host.part(title);
    save('part-'+win.crypto.randomUUID(),title,part.document);
    $('snapshot-title').value='';render();
    message.textContent=tr('Selection saved')+' · '+part.boundary+' '+tr('boundary links left in the source.');
  });
  $('make-snapshot').onclick=()=>guarded(()=>{
    const title=$('snapshot-title').value.trim();
    if(!title){message.textContent=tr('Name this snapshot first.');return;}
    save('snapshot-'+win.crypto.randomUUID(),title,host.current());
    $('snapshot-title').value='';render();
  });
  win.document.addEventListener('visibilitychange',()=>{if(win.document.hidden)flush();});
  win.addEventListener('pagehide',flush);
  function recent(doc){
    guarded(()=>{
      const keys=Object.keys(win.localStorage).filter(key=>key.startsWith(prefix+'recent-')).sort();
      const last=keys.at(-1);
      const stamp=Math.max(Date.now(),Number(last?.split('-').at(-1)||0)+1);
      save('recent-'+stamp,'Recent · '+doc.name,doc);
      for(const key of keys.slice(0,-4))win.localStorage.removeItem(key);
    });
  }
  return {reset,track,recent};
}
