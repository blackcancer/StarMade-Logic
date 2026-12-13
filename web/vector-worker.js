/** @fileoverview One worker per export. Request the next sheet only after rendering. */
import {vectorWriter} from './vector-writer.js';
let writer;
self.onmessage=async({data})=>{
 try{
  if(data.start)writer=vectorWriter(data.width,data.height,data.plan);
  else if(data.finish){self.postMessage({pdf:await writer.finish()});return;}
  else writer.add(data.svg);
  self.postMessage({next:true});
 }catch(error){self.postMessage({error:error.message});}
};
