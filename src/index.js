/**
 * @fileoverview Public, browser-safe authoring and ideal-event simulation API. Native I/O is dependency-injected.
 * @module StarMadeLogic
 * @author InitSysRev
 * @version 0.1.0-alpha.5
 */
'use strict';
export { LogicError } from './core/LogicError.js';
export { LogicDocument } from './model/LogicDocument.js';
export { CommandHistory } from './model/CommandHistory.js';
export { RuntimeState } from './model/RuntimeState.js';
export { readProject, writeProject } from './adapters/ProjectFile.js';
export { SmtplAdapter } from './adapters/SmtplAdapter.js';
export { constructionRows, exportBlocksCsv, exportConnectionsCsv, exportSchematicSvg } from './export/ConstructionPlan.js';
export { blockBehavior, behaviorCatalogue, SIMULATION_MODEL, SIMULATION_REFERENCE, SERVER_TICK_MILLISECONDS, DELAY_TICKS } from './simulation/BehaviorRegistry.js';
export { analyzeCircuit, simulationFingerprint } from './simulation/CircuitAnalysis.js';
export { analyzeRailTopology } from './simulation/RailAnalysis.js';
export { applyDisplayOperation, javaTrim } from './simulation/DisplayOperations.js';
export { LogicSimulator } from './simulation/LogicSimulator.js';
export { readScenario, runScenario } from './simulation/ScenarioRunner.js';
export { SimulationSession } from './simulation/SimulationSession.js';
export { SimulationCycleAnalysis } from './simulation/SimulationCycleAnalysis.js';
export { simulationDemo } from './simulation/SimulationExample.js';
export { defaultRailClock } from './projects/DefaultRailClock.js';

export { logicSymbols, visualCatalogue, resolveBlockVisual, createBlockIcon, blockIconMarkup, VISUAL_PROFILE } from './visual/BlockVisualRegistry.js';
export { LogicSvgRegistry, createLogicSvgElement, serializeLogicSvg } from './visual/LogicSvgRegistry.js';

export { physicalLayers, exportLayerSvg, timelineData, exportTimelineSvg } from './visual/AnalysisViews.js';

export {nativeConnectionTube, drawsNativeConnection} from './visual/NativeConnectionGeometry.js';

export {inspectPlacement,moveBlocks,transformBlocks,moveSymbols,insertTemplate,duplicateBlocks,removeBlocks,resizeVolume,connectedBlocks} from './commands/CircuitEdits.js';
export {exportConstructionDossier} from './export/ConstructionDossier.js';

export * from './visual/BuildIcons.js';
export * from './interaction/ViewportGesture.js';

export {DISPLAY_COMMANDS, DISPLAY_FUNCTIONS, displayVariables, analyzeDisplayText, completeDisplayText} from './terminal/DisplaySyntax.js';
