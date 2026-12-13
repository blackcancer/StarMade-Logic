/** @fileoverview Discover disjoint repeated subcircuits downstream of a common source.
 * A branch must be a directed tree, allowing reciprocal parent/child feedback.
 * Shared descendants or ambiguous cycles fall back to the general rank layout.
 */
import {LogicDocument} from '../model/LogicDocument.js';
import {analyzeRailTopology} from '../simulation/RailAnalysis.js';

export function parallelPlan(document){
 const blocks=document.readOnly().blocks;
 if(blocks.length>2000)return null;
 const nodes=new Map(blocks.map(block=>[block.id,{block,out:[],incoming:0}]));
 for(const edge of document.getEdges()){
   const from=nodes.get(edge.controllerId),to=nodes.get(edge.targetId);
   if(!from||!to)return null;
   from.out.push(to);to.incoming++;
 }
 const roots=[...nodes.values()].filter(n=>!n.incoming);
 if(roots.length!==1||roots[0].out.length<2)return null;
 const root=roots[0],seen=new Set([root]);
 function walk(node,parent,depth){
   if(seen.has(node)||depth>64)return null;
   seen.add(node);
   const children=[];
   for(const next of node.out){
     if(next===parent)continue;
     const child=walk(next,node,depth+1);
     if(!child)return null;
     children.push(child);
   }
   children.sort((a,b)=>a.feedback-b.feedback||b.height-a.height||a.key.localeCompare(b.key));
   const feedback=Number(node.out.includes(parent));
   const key=node.block.type+':'+feedback+'('+children.map(c=>c.key).join(',')+')';
   return {id:node.block.id,key,children,feedback,height:Math.max(1,children.reduce((sum,c)=>sum+c.height,0))};
 }
 const branches=[],leaves=[];
 for(const start of root.out){
   const tree=walk(start,root,0);
   if(!tree)return null;
   if(tree.children.length)branches.push(tree);
   else leaves.push(tree);
 }
 if(seen.size!==nodes.size||branches.length<2||branches.some(b=>b.key!==branches[0].key))return null;
 const pos=id=>nodes.get(id).block.position;
 const origin=root.block.position;
 const distance=({x,y,z})=>Math.abs(x-origin.x)+Math.abs(y-origin.y)+Math.abs(z-origin.z);
 function order(a,b){
   const p=pos(a.id),q=pos(b.id);
   return distance(p)-distance(q)||p.y-q.y||p.z-q.z||p.x-q.x;
 }
 branches.sort(order);leaves.sort(order);
 // The nearest entry anchors the top row. Read upstream around a closed track.
 const cycle=analyzeRailTopology(document).cycles.find(ids=>ids.includes(branches[0].id));
 if(cycle){
   const start=cycle.indexOf(branches[0].id);
   const index=new Map(cycle.map((id,i)=>[id,(start-i+cycle.length)%cycle.length]));
   branches.sort((a,b)=>(index.get(a.id)??Infinity)-(index.get(b.id)??Infinity));
 }
 const positions=new Map(),groups=[];
 const pitch=branches[0].height*110+20;
 function place(node,column,y,ids){
   ids.push(node.id);
   positions.set(node.id,{x:column*190,y});
   for(const child of node.children){
     place(child,column+1,y,ids);
     y+=child.height*110;
   }
 }
 branches.forEach((tree,i)=>{
   const ids=[];
   place(tree,1,i*pitch,ids);
   positions.get(tree.id).y-=36;
   groups.push(ids);
 });
 positions.set(root.block.id,{x:0,y:Math.round((branches.length-1)*pitch/2)-36});
 leaves.forEach((leaf,i)=>positions.set(leaf.id,{x:190,y:branches.length*pitch-110+i*110}));
 return {groups,positions};
}

/** Apply only on new native imports or an explicit whole-sheet arrangement. */
export function arrangeParallel(document){
 const plan=parallelPlan(document);
 if(!plan)return null;
 const data=document.snapshot();
 for(const block of data.blocks)block.layout=plan.positions.get(block.id);
 return new LogicDocument(data);
}
