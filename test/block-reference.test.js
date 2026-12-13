/** @fileoverview Stable electrical references and preservation of user names and internal identities. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {blockReference} from '../src/visual/BlockReference.js';
import {LogicDocument,defaultRailClock,writeProject,readProject,exportSchematicSvg,exportBlocksCsv,exportConnectionsCsv,exportConstructionDossier} from '../src/index.js';
import {exportLayerSvg,timelineData} from '../src/visual/AnalysisViews.js';
import {schematicContacts} from '../src/visual/SchematicSymbols.js';
import {routeSchematicWires} from '../src/visual/SchematicRouting.js';
test('automatic references use native families with stable identity numbers',()=>{
 for(const [type,prefix] of [[407,'CLK'],[406,'CLK'],[405,'SW'],[666,'SW'],[399,'SW'],[993,'SW'],[408,'AND'],[409,'OR'],[410,'NOT'],[667,'FF'],[662,'RL'],[672,'SPD'],[479,'DISP'],[8191,'U']])assert.equal(blockReference({id:'n42',type}),prefix+'42');
 assert.equal(blockReference({id:'custom-id',type:407,label:'  '}),'CLKcustom-id');
 assert.equal(blockReference({id:'n7',type:407,label:'n7'}),'CLK7');
 assert.equal(blockReference({id:'n7',type:407,label:' MY_CLOCK '}),'MY_CLOCK');
});
test('renaming persists in project files and every view without changing any connection identity',()=>{
 const source=defaultRailClock(),renamed=source.updateBlock('n2',{label:'MASTER_CLK'}),restored=readProject(writeProject(renamed));
 assert.deepEqual(restored.getEdges(),source.getEdges());assert.deepEqual(restored.block('n2').position,source.block('n2').position);
 assert.match(exportSchematicSvg(restored),/>MASTER_CLK<\/text>/);assert.match(exportLayerSvg(restored),/>MASTER_CLK<\/text>/);
 assert.equal(timelineData(restored,null).rows.find(row=>row.id==='n2').label,'MASTER_CLK');
 assert.equal(blockReference(source.removeBlock('n1').block('n2')),'CLK2');
});
test('switch, activation and rail wires terminate on the actual drawing contacts',()=>{
 for(const [type,expected] of [[666,{input:48,output:69,y:50}],[399,{input:48,output:69,y:50}],[405,{input:41,output:75,y:41}],[993,{input:41,output:75,y:41}],[662,{input:29,output:87,y:41}]]){
  assert.deepEqual(schematicContacts(type),expected);
  const blocks=[{id:'a',type,layout:{x:0,y:0}},{id:'b',type,layout:{x:240,y:0}}];
  const route=routeSchematicWires(blocks,[{id:'e',controllerId:'a',targetId:'b'}],120,72).routes[0];
  assert.deepEqual(route.points[0],{x:expected.output,y:expected.y});assert.deepEqual(route.points.at(-1),{x:240+expected.input,y:expected.y});
 }
});

test('construction exports identify automatic and renamed references alongside stable internal IDs',async()=>{
 const doc=defaultRailClock().updateBlock('n2',{label:'MASTER_CLK'});
 assert.match(exportBlocksCsv(doc),/"Reference"/);assert.match(exportBlocksCsv(doc),/"MASTER_CLK"/);assert.match(exportBlocksCsv(doc),/"SW14"/);
 assert.match(exportConnectionsCsv(doc),/"ControllerReference","TargetReference"/);assert.match(exportConnectionsCsv(doc),/"MASTER_CLK"/);
 assert.match(await exportConstructionDossier(doc),/<td>n2<\/td><td>MASTER_CLK<\/td>/);
});

test('AND and curved OR leads meet their real glyph edges without floating gaps',()=>{
 for(const [type,input,output] of [[408,29,74],[409,35,85],[407,32,84],[667,33,83]]){
  const doc=LogicDocument.create().addBlock({x:0,y:0,z:0},type),svg=exportSchematicSvg(doc);
  assert(svg.includes(`d="M20 41H${input}"`));assert(svg.includes(`d="M${output} 41H100"`));
  assert.equal((svg.match(/data-port="input"/g)??[]).length,1);
 }
});
