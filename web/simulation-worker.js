/**
 * @fileoverview Browser module worker for bounded simulation command execution.
 * @module simulation-worker
 * @author InitSysRev
 * @version 0.1.0-alpha.2
 */
'use strict';
import {evaluate} from './scenarios.js';
import { SimulationSession } from '../src/simulation/SimulationSession.js';
import { LogicDocument } from '../src/model/LogicDocument.js';
import { SimulationCycleAnalysis } from '../src/simulation/SimulationCycleAnalysis.js';
const session = new SimulationSession();
let analysis = null;
self.addEventListener('message',event => {
  const {epoch,requestId} = event.data ?? {};
  try {
    if(event.data?.op==='scenario'){
      const result=evaluate(new LogicDocument(event.data.project),event.data.task);
      self.postMessage({epoch,requestId,result});
    }else if (event.data?.op === 'analyze') {
      if (event.data.project) analysis = new SimulationCycleAnalysis(new LogicDocument(event.data.project),{railPreview:true,stimuli:event.data.stimuli});
      if (!analysis) throw new Error('Initialize cycle analysis with a project.');
      const frames = event.data.project ? [analysis.snapshot()] : [];
      const report = analysis.advance(snapshot => frames.push(snapshot));
      self.postMessage({epoch,requestId,analysis:report,frames});
    } else self.postMessage({epoch,requestId,...session.handle(event.data)});
  }
  catch (error) { self.postMessage({epoch,requestId,error:{code:error.code ?? 'E_WORKER',message:error.message}}); }
});
