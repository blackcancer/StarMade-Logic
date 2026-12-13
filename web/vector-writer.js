/** @fileoverview PDFKit writes native paths, subset fonts, QR annotations and JSON. */
import {PDFDocument,render,sans,cjk} from '../assets/pdf-codecs.js';
import {unzlibSync} from '../assets/qr-codecs.js';

const font=data=>unzlibSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
export function vectorWriter(width,height,plan){
 const mm=72/25.4,size=[width*mm,height*mm];
 const pdf=new PDFDocument({autoFirstPage:false,margin:0,size,font:null,pdfVersion:'1.4'});
 const chunks=[];
 const done=new Promise((resolve,reject)=>{
  pdf.on('data',bytes=>chunks.push(bytes));
  pdf.on('error',reject);
  pdf.on('end',()=>resolve(new Blob(chunks,{type:'application/pdf'})));
 });
 pdf.registerFont('Sans',font(sans));
 // Leave only the project attachment uncompressed for bounded offline import.
 const file=pdf.ref({Type:'EmbeddedFile',Subtype:'application#2Fjson'});
 file.compress=false;file.end(plan.bytes);
 const name='project.smlogic.json';
 const spec=pdf.ref({Type:'Filespec',F:new String(name),EF:{F:file}});
 spec.end();pdf.addNamedEmbeddedFile(name,spec);
 let japanese=false;
 function add(svg){
  if(!japanese&&svg.includes('font-family="CJK"')){
   pdf.registerFont('CJK',font(cjk));japanese=true;
  }
  pdf.addPage();
  render(pdf,svg,0,0,{assumePt:true,width:size[0],height:size[1],
   fontCallback:family=>family==='CJK'?'CJK':'Sans'});
  if(plan.url)pdf.link((width-189)*mm,(height-49)*mm,38*mm,38*mm,plan.url);
 }
 return {add,finish(){pdf.end();return done;}};
}
