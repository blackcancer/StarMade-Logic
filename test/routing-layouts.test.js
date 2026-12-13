/** @fileoverview Independent geometric acceptance across common circuit topologies and arbitrary layouts. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {routeSchematicWires} from '../src/visual/SchematicRouting.js';
import {schematicContacts} from '../src/visual/SchematicSymbols.js';
const block=(id,x,y,type=407)=>({id,type,layout:{x,y}});
const edges=pairs=>pairs.map(([controllerId,targetId],i)=>({id:'edge-'+i,controllerId,targetId}));
const scenarios=[
 {name:'five sources converge on a single OR input',blocks:[...Array.from({length:5},(_,i)=>block('s'+i,0,i*130)),block('or',600,260,409)],links:Array.from({length:5},(_,i)=>['s'+i,'or'])},
 {name:'one source fans out to five destinations',blocks:[block('source',0,260),...Array.from({length:5},(_,i)=>block('t'+i,600,i*130))],links:Array.from({length:5},(_,i)=>['source','t'+i])},
 {name:'diamond branches rejoin at one logical input',blocks:[block('a',0,200),block('b',260,60),block('c',260,360),block('d',600,200,409)],links:[['a','b'],['a','c'],['b','d'],['c','d']]},
 {name:'six-stage chain closes a feedback loop',blocks:[block('a',0,0),block('b',250,0),block('c',500,0),block('d',500,200),block('e',250,200),block('f',0,200)],links:[['a','b'],['b','c'],['c','d'],['d','e'],['e','f'],['f','a']]},
 {name:'three columns contain independent and converging networks',blocks:Array.from({length:9},(_,i)=>block('n'+i,(i%3)*300,Math.floor(i/3)*180)),links:[['n0','n4'],['n3','n1'],['n6','n7'],['n1','n5'],['n4','n5'],['n7','n8'],['n8','n2'],['n2','n0']]},
 {name:'unconnected intervening symbols are obstacles',blocks:[block('source',0,0),block('target',650,0),block('obstacle1',250,0),block('obstacle2',420,-40)],links:[['source','target']]},
 {name:'staggered off-grid symbols include negative coordinates',blocks:[block('a',-125,-80),block('b',180,37),block('c',410,225),block('d',740,-31),block('e',920,380)],links:[['a','c'],['b','d'],['c','e'],['a','b'],['e','a']]}
];
const within=(p,a,b)=>p.x>=Math.min(a.x,b.x)&&p.x<=Math.max(a.x,b.x)&&p.y>=Math.min(a.y,b.y)&&p.y<=Math.max(a.y,b.y);
function suffix(route,p){
 for(let i=1;i<route.points.length;i++)if(within(p,route.points[i-1],route.points[i])){
  const points=[p,...route.points.slice(i)],out=[];
  for(const point of points){const a=out.at(-2),b=out.at(-1);if(b&&b.x===point.x&&b.y===point.y)continue;if(a&&a.x===b.x&&b.x===point.x||a&&a.y===b.y&&b.y===point.y)out.pop();out.push(point);}return out;
 }
 assert.fail('Shared segment midpoint must belong to its route');
}
function verify(blocks,links,result){
 assert.equal(result.routes.length,links.length);const byId=new Map(blocks.map(item=>[item.id,item]));
 for(const b of blocks)assert.equal(result.inputs.get(b.id).length,1,'Every symbol exposes one logical input, independent of fan-in');
 for(const route of result.routes){
  assert.equal(route.unrouted,false,'Missing route '+route.edgeId);assert(route.path.length>0);
  const edge=links.find(item=>item.id===route.edgeId),source=byId.get(edge.controllerId),target=byId.get(edge.targetId),from=schematicContacts(source.type),to=schematicContacts(target.type);
  assert.deepEqual(route.points[0],{x:source.layout.x+from.output,y:source.layout.y+from.y});assert.deepEqual(route.points.at(-1),{x:target.layout.x+to.input,y:target.layout.y+to.y});
  for(let i=1;i<route.points.length;i++){
   const a=route.points[i-1],b=route.points[i];assert(a.x===b.x||a.y===b.y,'Wire must be orthogonal');assert.notDeepEqual(a,b,'No zero-length segment');
   for(const symbol of blocks){
    if(i===1&&symbol.id===source.id||i===route.points.length-1&&symbol.id===target.id)continue;
    // These fixtures use delay and OR glyphs; their visible bodies occupy this local box.
    const left=symbol.layout.x+29,right=symbol.layout.x+85,top=symbol.layout.y+24,bottom=symbol.layout.y+58;
    const enters=a.y===b.y?a.y>top&&a.y<bottom&&Math.min(a.x,b.x)<right&&Math.max(a.x,b.x)>left:a.x>left&&a.x<right&&Math.min(a.y,b.y)<bottom&&Math.max(a.y,b.y)>top;
    assert(!enters,`${route.edgeId} crosses the body of ${symbol.id}`);
   }
  }
 }
 for(let i=0;i<result.routes.length;i++)for(let j=0;j<i;j++){
  const one=result.routes[i],two=result.routes[j];if(one.net===two.net)continue;
  for(let u=1;u<one.points.length;u++)for(let v=1;v<two.points.length;v++){
   const [a,b,c,d]=[one.points[u-1],one.points[u],two.points[v-1],two.points[v]],h=a.y===b.y;if(h!==(c.y===d.y))continue;
   const axis=h?'x':'y',cross=h?'y':'x',lo=Math.max(Math.min(a[axis],b[axis]),Math.min(c[axis],d[axis])),hi=Math.min(Math.max(a[axis],b[axis]),Math.max(c[axis],d[axis]));if(hi<=lo)continue;
   const gap=Math.abs(a[cross]-c[cross]);if(gap===0){
    assert.equal(one.target,two.target,'Different destinations cannot silently share a wire');const midpoint=h?{x:(lo+hi)/2,y:a.y}:{x:a.x,y:(lo+hi)/2};assert.deepEqual(suffix(one,midpoint),suffix(two,midpoint),'Only the common tail leading to the same input may overlap');
   }else if(hi-lo>=32)assert(gap>=16,`Parallel foreign wires are only ${gap}px apart`);
  }
 }
}
for(const scenario of scenarios)test(scenario.name,()=>{
 const links=edges(scenario.links),result=routeSchematicWires(scenario.blocks,links,120,72);verify(scenario.blocks,links,result);
 const renamed=new Map(scenario.blocks.map((item,i)=>[item.id,'opaque-'+(scenario.blocks.length-i)*37]));
 const transformed=scenario.blocks.map(item=>({...item,id:renamed.get(item.id),layout:{x:item.layout.x+37,y:item.layout.y-53}})).reverse();
 const mapped=links.map(item=>({...item,controllerId:renamed.get(item.controllerId),targetId:renamed.get(item.targetId)})).reverse();
 const translated=routeSchematicWires(transformed,mapped,120,72);verify(transformed,mapped,translated);
 for(const route of result.routes){const other=translated.routes.find(item=>item.edgeId===route.edgeId);assert.deepEqual(other.points.map(p=>({x:p.x-37,y:p.y+53})),route.points,'Translation, input order and opaque names must preserve geometry');assert.equal(other.bridges,route.bridges);}
});
