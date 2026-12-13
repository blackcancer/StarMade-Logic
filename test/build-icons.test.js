/** @fileoverview Native inventory identity, sprite cells and honest missing-asset handling. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildIconCell,createBuildIcon,buildPlacementRestriction,matchesBuildCategory} from '../src/visual/BuildIcons.js';
function fakeDocument(){return {baseURI:'https://workbench.test/',createElement(){return {style:{},dataset:{},classList:{add(){}},setAttribute(){}};}};}
const entry={id:405,name:'Renamed memory output',iconIndex:332,blockStyle:0};
const sheets=new Map([[1,{layer:1,width:2048,height:2048,url:'blob:https://workbench.test/sheet1'}]]);
test('native inventory icon 332 selects sheet 1, cell 76 (not face texture 427 or block 405)',()=>{
  assert.deepEqual(buildIconCell(332,2048,2048),{layer:1,index:76,column:12,row:4,x:1536,y:512,width:128,height:128});
});
test('sheet boundaries and last valid icon are exact',()=>{
  assert.equal(buildIconCell(255,256,256).layer,0);assert.equal(buildIconCell(256,256,256).layer,1);
  assert.deepEqual([buildIconCell(8191,4096,4096).column,buildIconCell(8191,4096,4096).row],[15,15]);
});
test('malformed icon index or sheet dimensions fail explicitly',()=>{
  for(const args of [[-1,256,256],[8192,256,256],[.5,256,256],[332,17,17],[332,2048,1024],[332,8192,8192],[332,0,0]])assert.throws(()=>buildIconCell(...args),RangeError);
});
test('palette item uses a native sprite CSS crop without an SVG symbol',()=>{
  const icon=createBuildIcon(entry,sheets,{document:fakeDocument()});
  assert.equal(icon.dataset.gameBlockIcon,'405');assert.equal(icon.dataset.iconIndex,'332');assert.equal(icon.style.backgroundSize,'1600% 1600%');
  assert.match(icon.style.backgroundImage,/sheet1/);assert.ok(!('innerHTML' in icon));
  assert.equal(createBuildIcon({...entry,name:'Other label'},sheets,{document:fakeDocument()}).style.backgroundImage,icon.style.backgroundImage);
});
test('missing icon metadata and unavailable sheets retain numeric block identity',()=>{
  for(const e of [entry,{...entry,iconIndex:null},{...entry,iconIndex:undefined}]){
    const icon=createBuildIcon(e,new Map(),{document:fakeDocument()});assert.equal(icon.textContent,'#405');assert.equal(icon.style.backgroundImage,undefined);
  }
});
test('DOM helper rejects wrong dimensions, missing records and executable URLs',()=>{
  for(const size of [NaN,0,200])assert.throws(()=>createBuildIcon(entry,sheets,{size,document:fakeDocument()}),RangeError);
  assert.throws(()=>createBuildIcon(null,sheets,{document:fakeDocument()}),TypeError);
  assert.throws(()=>createBuildIcon(entry,sheets,{document:null}),TypeError);
  assert.throws(()=>createBuildIcon(entry,new Map([[1,{layer:1,width:256,height:256,url:'javascript:alert(1)'}]]),{document:fakeDocument()}),TypeError);
});
test('catalogue restrictions distinguish unsupported LOD from block simulation',()=>{
  assert.equal(buildPlacementRestriction(entry),null);assert.equal(buildPlacementRestriction({...entry,lodShape:'0',lodShapeActive:'2'}),null);
  for(const e of [{...entry,placable:false},{...entry,blockStyle:-1},{...entry,blockStyle:7},{...entry,blockStyle:undefined},{...entry,lodShape:'door.mesh'}])assert.equal(typeof buildPlacementRestriction(e),'string');
});
test('palette categories use native flags, not display labels',()=>{
  assert.equal(matchesBuildCategory({...entry,logicBlock:true},'logic'),true);assert.equal(matchesBuildCategory({...entry,id:479},'logic'),false);
  assert.equal(matchesBuildCategory({...entry,name:'AND'},'logic'),false);
  assert.equal(matchesBuildCategory({...entry,door:true},'outputs'),true);assert.equal(matchesBuildCategory({...entry,lightSource:true},'outputs'),true);
  assert.equal(matchesBuildCategory({...entry,id:479},'outputs'),true);assert.equal(matchesBuildCategory(entry,'outputs'),false);
  assert.equal(matchesBuildCategory(entry,'all'),true);assert.equal(matchesBuildCategory(entry,'bogus'),false);
});

test('output palette includes rails and activatable equipment while consoles stay outside circuit logic',()=>{
  for(const typeName of ['RAIL_BASIC','RAIL_DOCKER','PICKUP_RAIL','SHOOTOUT_RAIL','RAIL_SPEED_CONTROLLER']){
    assert.equal(matchesBuildCategory({...entry,typeName},'outputs'),true);
    assert.equal(matchesBuildCategory({...entry,typeName},'logic'),false);
  }
  for(const typeName of ['BLUE_CONSOLE','RED_CONSOLE_INNER_CORNER']){
    const consoleBlock={...entry,typeName,logicBlock:true,canActivate:true};
    assert.equal(matchesBuildCategory(consoleBlock,'logic'),false);
    assert.equal(matchesBuildCategory(consoleBlock,'outputs'),true);
    assert.equal(matchesBuildCategory(consoleBlock,'all'),true);
  }
  assert.equal(matchesBuildCategory({...entry,id:479,logicBlock:true},'logic'),false);
  assert.equal(matchesBuildCategory({...entry,logicBlock:true,canActivate:true},'outputs'),false);
  assert.equal(matchesBuildCategory({...entry,canActivate:true},'outputs'),true);
});
