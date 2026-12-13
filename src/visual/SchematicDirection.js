/** @fileoverview Direction of a native controller-to-target relationship, outside shared trunks. */
'use strict';
/**
 * Put the arrow on the last independent stretch, so converging controllers keep
 * distinct directions before their common input contact. Shared geometry does
 * not turn their individual relationships into an electrical net.
 * @param {object} route Routed native relationship with at least two distinct points.
 * @param {object[]} routes Other native relationships.
 * @param {object[]} boxes Symbol selection footprints to avoid.
 * @returns {{x:number,y:number,angle:number}} Arrow position and tangent in degrees.
 */
export function connectionDirection(route,routes,boxes=[]){
 let independent=null,fallback=null,longest=-1;
 for(let i=1;i<route.points.length;i++){
  const a=route.points[i-1],b=route.points[i],horizontal=a.y===b.y,axis=horizontal?'x':'y',cross=horizontal?'y':'x';
  const sign=Math.sign(b[axis]-a[axis]),length=Math.abs(b[axis]-a[axis]),blocked=[],cuts=[0,length];
  const reserve=(start,end)=>{
   const lo=Math.max(0,Math.min(start,end)),hi=Math.min(length,Math.max(start,end));
   if(hi<=lo)return;
   blocked.push([lo,hi]);cuts.push(lo,hi);
  };
  for(const box of boxes){
   if(a[cross]<box[cross]||a[cross]>box[cross]+box[horizontal?'height':'width'])continue;
   reserve(sign*(box[axis]-a[axis]),sign*(box[axis]+box[horizontal?'width':'height']-a[axis]));
  }
  for(const other of routes){
   if(other.edgeId===route.edgeId||other.unrouted)continue;
   for(let j=1;j<other.points.length;j++){
    const c=other.points[j-1],d=other.points[j];
    if((c.y===d.y)===horizontal){
     if(c[cross]!==a[cross])continue;
     reserve(sign*(c[axis]-a[axis]),sign*(d[axis]-a[axis]));
    }else{
     if(a[cross]<Math.min(c[cross],d[cross])||a[cross]>Math.max(c[cross],d[cross]))continue;
     const at=sign*(c[axis]-a[axis]);reserve(at-12,at+12);
    }
   }
  }
  const position=n=>({x:horizontal?a.x+sign*n:a.x,y:horizontal?a.y:a.y+sign*n,angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI});
  if(length>longest){fallback=position(length/2);longest=length;}
  cuts.sort((x,y)=>x-y);
  for(let j=1;j<cuts.length;j++){
   const mid=(cuts[j-1]+cuts[j])/2;
   if(cuts[j]-cuts[j-1]>=16&&!blocked.some(([lo,hi])=>mid>lo&&mid<hi))independent=position(mid);
  }
 }
 return independent??fallback;
}
