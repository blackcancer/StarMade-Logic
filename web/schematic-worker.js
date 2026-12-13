/** @fileoverview Cancellable schematic routing from an immutable authoring snapshot. */
import {LogicDocument} from '/src/model/LogicDocument.js';
import {exportSchematicSvg} from '/src/export/ConstructionPlan.js';
let active,session;
self.onmessage=event=>{
  try{
    const request=event.data;
    if(request?.op==='route'){
      if(active!==request.session){active=request.session;session={};}
      let last=0;
      session.progress=request.progress?(progress,total)=>{
        if(progress===total||progress-last>=8){last=progress;self.postMessage({progress,total});}
      }:undefined;
      self.postMessage({svg:exportSchematicSvg(new LogicDocument(request.project),session)});
    }else self.postMessage({svg:exportSchematicSvg(new LogicDocument(request))});
  }
  catch(error){self.postMessage({error:error.message});}
};
