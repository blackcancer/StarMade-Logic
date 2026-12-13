/** @fileoverview Printable point-to-point schematics. Units are tenths of a millimetre. */
import {schematicSymbol,schematicContacts,schematicBodyContacts} from '../src/visual/SchematicSymbols.js';
import {schematicWireColour} from '../src/visual/SchematicAppearance.js';
import {blockReference} from '../src/visual/BlockReference.js';

export function wiringPages(edges,w,h){
 const cols=Math.floor((w-480)/800),rows=Math.floor((h-870)/124);
 const pages=[],size=cols*rows;
 for(let start=0;start<edges.length;start+=size){
  const batch=edges.slice(start,start+size);
  pages.push({label:'Wiring   ·   '+(start+1)+'–'+(start+batch.length),edges:batch,cols,rows,start});
 }
 return pages;
}

export function drawWiring(sheet,page,w,h,byId,layerSheets,accent,mono,{svg,text,ink,line,tint}){
 const width=(w-480)/page.cols,step=(h-870)/page.rows;
 const palette=new Map();
 function endpoint(g,id,pos,out){
  const b=byId.get(id),x=out?18:width-18,anchor=out?'start':'end';
  const label=b?blockReference(b):'EXT';
  const ref=layerSheets.has(id)?'  / S'+layerSheets.get(id):'';
  const side=svg(g,'g',{'data-endpoint':out?'controller':'target'});
  const name=text(side,x,38,label,29,ink,width/2-126);
  name.setAttribute('text-anchor',anchor);name.setAttribute('font-weight','600');
  const xyz=[pos.x,pos.y,pos.z].join(', ');
  text(side,x,105,xyz+ref,22,accent,width/2-54).setAttribute('text-anchor',anchor);
  if(!b){
   svg(side,'circle',{cx:x,cy:64,r:6,fill:'none',stroke:ink,'stroke-width':3});
   return x;
  }
  side.dataset.blockId=b.id;
  const centre=out?width*.26:width*.74;
  const contact=schematicContacts(b.type),pin=out?contact.output:contact.input;
  const body=schematicBodyContacts(b.type)[out?1:0];
  const symbol=svg(side,'g',{'data-schematic-symbol':'',transform:'translate('+(centre-60)+' '+(64-contact.y)+')',stroke:ink,color:ink,fill:'none','stroke-width':2.8});
  // Only trusted geometry from the bundled symbol registry enters the SVG.
  svg(symbol,'g',{transform:'translate(20 20)'}).innerHTML=schematicSymbol(b.type).markup;
  svg(symbol,'path',{d:'M'+body+' '+contact.y+'H'+pin});
  svg(symbol,'circle',{cx:pin,cy:contact.y,r:4,fill:'white'});
  return centre-60+pin;
 }
 page.edges.forEach((edge,i)=>{
  const x=290+Math.floor(i/page.rows)*width,y=270+i%page.rows*step;
  const g=svg(sheet,'g',{'data-wiring-row':page.start+i+1,transform:'translate('+x+' '+y+')'});
  if(i%page.rows%2===0)svg(g,'rect',{width,height:step,fill:tint});
  svg(g,'path',{d:'M0 0H'+width+'V'+step,fill:'none',stroke:line,'stroke-width':1});
  const a=endpoint(g,edge.controllerId,edge.controller,true);
  const b=endpoint(g,edge.targetId,edge.target,false);
  const colour=edge.colour??schematicWireColour(edge.controllerId??edge.id);
  if(!palette.has(colour))palette.set(colour,mono?ink:'rgb('+colour.slice(1).match(/../g).map(hex=>Math.round(parseInt(hex,16)*.57)).join(',')+')');
  const stroke=palette.get(colour),mid=width/2;
  text(g,mid,32,edge.id,20,accent,150).setAttribute('text-anchor','middle');
  svg(g,'path',{'data-wire':'true','data-edge-id':edge.id,'data-controller-id':edge.controllerId??'','data-target-id':edge.targetId??'',d:'M'+a+' 64H'+b,stroke,'stroke-width':3});
  svg(g,'path',{'data-wire-arrow':'','data-edge-id':edge.id,d:'M'+(mid-12)+' 53l20 11-20 11Z',fill:stroke});
 });
 text(sheet,238,h-535,'Controller → target    ·    X, Y, Z    ·    EXT = external'+(layerSheets.size?'    ·    S = layer sheet':''),24,accent,w-500);
}
