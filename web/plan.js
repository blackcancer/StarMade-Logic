/** @fileoverview Self-contained Logic plan links, PDF attachment and camera capture. */
import {qr,scan,zlibSync,unzlibSync} from '../assets/qr-codecs.js';
import {readProject} from '../src/adapters/ProjectFile.js';

const base='https://initsysrev.net:8005/',tag='#logic1=',prefix=base+tag;
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const limit=64*1024*1024;
// Frozen v1 dictionary. The complete JSON is compressed, including uncommon project fields.
const dictionary=encoder.encode('{"format":"starmade-logic","schemaVersion":1,"name":"","profile":"starmade-open-e5a3b49","templateVersion":5,"nextId":1,"bounds":{"min":{"x":0,"y":0,"z":0},"max":{"x":31,"y":31,"z":31}},"blocks":[{"id":"n1","position":{"x":0,"y":0,"z":0},"type":405,"hp":127,"active":false,"orientation":0,"extra":0,"label":"","layout":{"x":0,"y":0}}],"connections":[{"id":"n2","target":{"x":0,"y":0,"z":0},"controllers":[{"id":"n3","position":{"x":0,"y":0,"z":0}}]}],"texts":[],"filters":[],"production":[],"productionLimits":[],"fillUpFilters":[]}');
export function planCode(doc){
 const bytes=encoder.encode(JSON.stringify(doc.readOnly()));
 if(bytes.length>limit)throw Error('Project exceeds 64 MiB.');
 const packed=zlibSync(bytes,{dictionary,level:9});
 if(packed.length>2190)return {bytes};
 const url=prefix+btoa(String.fromCharCode(...packed)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 const code=qr(0,url.length<=2331?'M':'L');
 code.addData(url,'Byte');code.make();
 const size=code.getModuleCount();
 let path='';
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  if(code.isDark(y,x))path+='M'+x+' '+y+'h1v1h-1Z';
 }
 return {bytes,url,size,path,dark:code.isDark};
}
export function fromLink(url){
 if(!url.startsWith(prefix)||url.length>2953)throw Error('Expected a Logic project QR.');
 const packed=Uint8Array.from(atob(url.slice(prefix.length).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
 const bytes=unzlibSync(packed,{dictionary});
 // fflate does not check the zlib trailer on decode.
 let a=1,b=0;
 for(const v of bytes){a=(a+v)%65521;b=(b+a)%65521;}
 if(new DataView(packed.buffer).getUint32(packed.length-4)!==b*65536+a)throw Error('Damaged project QR.');
 return readProject(decoder.decode(bytes));
}
export function scanPhoto({data,width,height}){
 let result=scan(data,width,height);
 // Some print rasterizers round each dark module outwards. Retry with
 // a 2×2 maximum filter to recover the lost one-pixel white gaps.
 if(!result){
  const light=data.slice(),stride=width*4;
  for(let y=0;y<height-1;y++)for(let x=0;x<width-1;x++){
   const i=y*stride+4*x;
   for(let c=i;c<i+3;c++)light[c]=Math.max(data[c],data[c+4],data[c+stride],data[c+stride+4]);
  }
  result=scan(light,width,height);
 }
 // A dense printed code can fall between sampling positions. Change the
 // sampling grid for small crops only, keeping camera-sized buffers bounded.
 if(!result&&Math.max(width,height)<=1024){
  const w=Math.ceil(width*1.5),h=Math.ceil(height*1.5);
  const enlarged=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++){
   const row=Math.floor(y*height/h)*width;
   for(let x=0;x<w;x++){
    const source=(row+Math.floor(x*width/w))*4;
    for(let c=0;c<4;c++)enlarged[(y*w+x)*4+c]=data[source+c];
   }
  }
  result=scan(enlarged,w,h);
 }
 if(!result)throw Error('QR not found. Move closer and include the entire white border.');
 return fromLink(result.data);
}
export const attachment='/Type /EmbeddedFile /Subtype /application#2Fjson /Length ';
export async function readPlan(file){
 if(file.size>128*1024*1024)throw Error('PDF exceeds 128 MiB.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 const raw=new TextDecoder('latin1').decode(bytes);
 const header=attachment.replaceAll(' /Subtype','\n/Subtype').replace(' /Length','\n/Length');
 const format=raw.includes(header)?header:attachment;
 const pos=raw.indexOf(format);
 // Browser-printed sheets have no attachment. Accept only Logic link
 // annotations emitted by the print layout. No URL is fetched or followed.
 if(raw.startsWith('%PDF-')&&pos<0){
  let project;
  const annotations=/\/Subtype\s*\/Link\b[^<>]{0,512}\/A\s*<<[^<>]{0,128}\/S\s*\/URI\s*\/URI\s*\(([^()]{1,2953})\)/g;
  for(const [,address] of raw.matchAll(annotations)){
   const url=address.replace(/^https:\/\/initsysrev\.net:8005\/\?open=plan#logic1=/,prefix);
   if(!url.startsWith(prefix))continue;
   if(project&&project!==url)throw Error('This PDF links to different projects. Scan one QR instead.');
   project=url;
  }
  if(project)return fromLink(project);
 }
 const match=raw.slice(pos+format.length,pos+format.length+32).match(/^(\d+)[ \n]>>\nstream\n/);
 if(!raw.startsWith('%PDF-')||pos<0||!match)throw Error('Open a Logic PDF with an embedded project or a clickable project QR.');
 const start=pos+format.length+match[0].length,end=start+Number(match[1]);
 if(raw.slice(end,end+10)!=='\nendstream')throw Error('Incomplete Logic PDF.');
 return readProject(decoder.decode(bytes.subarray(start,end)));
}
export function installPlans(open,safely){
 const $=id=>document.getElementById(id);
 for(const id of ['plan','camera']){
  const input=$(id+'-file');
  $('open-'+id).onclick=()=>input.click();
  input.onchange=()=>safely(async()=>{
   const file=input.files[0];input.value='';
   if(!file)return;
   if(id==='plan'){open(await readPlan(file));return;}
   const photo=await window.createImageBitmap(file);
   try{
    const canvas=document.createElement('canvas'),scale=Math.min(1,2400/Math.max(photo.width,photo.height));
    canvas.width=photo.width*scale;canvas.height=photo.height*scale;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(photo,0,0,canvas.width,canvas.height);
    open(scanPhoto(ctx.getImageData(0,0,canvas.width,canvas.height)));
   }finally{photo.close();}
  });
 }
 function follow(){
  const hash=window.location.hash;
  if(hash.startsWith(tag))safely(()=>open(fromLink(base+hash)));
 }
 window.addEventListener('hashchange',follow);follow();
}
