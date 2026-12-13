/** @fileoverview Directed layout on diagram coordinates. Feedback edges remain in the model. */
import {arrangeParallel} from './ParallelBranches.js';
import {LogicDocument} from '../model/LogicDocument.js';

/** Layer a selection from sources to sinks. Break feedback ties deterministically
 * in document order and sweep adjacent ranks to bring connected lanes together. */
export function arrangeSymbols(document,ids=null){
  if(!ids&&!document.readOnly().blocks.some(b=>b.locked)){
    const repeated=arrangeParallel(document);
    if(repeated)return repeated;
  }
  const data=document.snapshot(),subset=ids&&new Set(ids);
  const items=new Map(),fixed=[];
  for(const block of data.blocks){
    if(block.locked||subset&&!subset.has(block.id)){fixed.push(block.layout);continue;}
    items.set(block.id,{block,rank:0,row:items.size,parents:[],children:[],degree:0,placed:false});
  }
  for(const {controllerId,targetId} of document.getEdges()){
    const a=items.get(controllerId),b=items.get(targetId);
    if(!a||!b||a===b)continue;
    a.children.push(b);b.parents.push(a);b.degree++;
  }
  const nodes=[...items.values()],queue=nodes.filter(n=>!n.degree),ranks=[];
  const frontier=new Set();
  let start=0;
  for(let i=0;i<nodes.length;i++){
    if(i===queue.length){
      while(nodes[start].placed)start++;
      // Prefer a feedback loop already reached from an upstream source.
      queue.push(frontier.values().next().value??nodes[start]);
    }
    const node=queue[i];node.placed=true;frontier.delete(node);
    (ranks[node.rank]??=[]).push(node);
    for(const child of node.children){
      if(child.placed)continue;
      child.rank=Math.max(child.rank,node.rank+1);
      if(!--child.degree)queue.push(child);
      else frontier.add(child);
    }
  }
  function sweep(rows,key){
    for(const row of rows){
      for(const node of row){
        const peers=node[key];
        node.score=peers.length?peers.reduce((sum,n)=>sum+n.row,0)/peers.length:node.row;
      }
      row.sort((a,b)=>a.score-b.score);
      row.forEach((n,i)=>{n.row=i;});
    }
  }
  sweep(ranks,'parents');sweep([...ranks].reverse(),'children');sweep(ranks,'parents');
  // Reserve neighbouring slots around off-grid fixed symbols too.
  const occupied=new Set();
  for(const p of fixed){
    for(let i=Math.floor(p.x/240);i<=Math.ceil(p.x/240);i++)
      for(let j=Math.floor(p.y/150);j<=Math.ceil(p.y/150);j++)
        if(Math.abs(p.x-i*240)<160&&Math.abs(p.y-j*150)<106)occupied.add(i+','+j);
  }
  for(const [i,row] of ranks.entries()){
    let j=0;
    for(const item of row){
      while(occupied.has(i+','+j))j++;
      item.block.layout={x:i*240,y:j++*150};
    }
  }
  return new LogicDocument(data);
}

/** Align the grabbed symbol to nearby rows and columns in screen pixels.
 * Holding Alt bypasses both grid and alignment. */
export function snapDrag(drag,pointer,fine,step){
  const delta={x:Math.round(pointer.x-drag.start.x),y:Math.round(pointer.y-drag.start.y)};
  drag.svg.querySelectorAll('[data-snap-guide]').forEach(line=>line.remove());
  if(fine)return delta;
  const box=drag.svg.viewBox.baseVal;
  const scale=drag.svg.getBoundingClientRect().width/box.width;
  for(const axis of ['x','y']){
    const value=drag.anchor[axis]+delta[axis];
    let best=Math.min(10,6/scale),match=null;
    for(const pos of drag.fixed){
      const gap=Math.abs(pos[axis]-value);
      if(gap<best){best=gap;match=pos;}
    }
    if(!match){if(step)delta[axis]=Math.round(delta[axis]/step)*step;continue;}
    delta[axis]=match[axis]-drag.anchor[axis];
    const line=document.createElementNS(drag.svg.namespaceURI,'path');
    line.setAttribute('data-snap-guide',axis);
    line.setAttribute('d',axis==='x'?`M${match.x+60} ${box.y}v${box.height}`:`M${box.x} ${match.y+41}h${box.width}`);
    drag.svg.append(line);
  }
  return delta;
}
