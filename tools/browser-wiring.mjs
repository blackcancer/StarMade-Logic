/** @fileoverview Coloured nets, explicit junctions and interactive following in Chromium. */
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const out=new URL('../evidence/wiring/',import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,args:['--no-sandbox','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(String(e)));const check=s=>{checks.push(s);console.log('PASS:',s);};
try{
 if(process.env.STARMADE_LOGIC_URL)await page.goto(process.env.STARMADE_LOGIC_URL,{waitUntil:'load'});
 else await page.setContent(await readFile(new URL('../offline/StarMade-Logic.html',import.meta.url),'utf8'),{waitUntil:'load'});
 const wires=page.locator('#diagram [data-wire]');assert.equal(await wires.count(),25);
 const colours=()=>wires.evaluateAll(paths=>paths.map(path=>({edge:path.dataset.edgeId,net:path.dataset.net,colour:path.getAttribute('stroke')})));
 const initial=await colours();assert(new Set(initial.map(v=>v.colour)).size>=8);
 for(const wire of initial)assert(initial.filter(v=>v.net===wire.net).every(v=>v.colour===wire.colour));
 assert.equal(await page.locator('#diagram [data-wire-halo]').count(),25);
 const junctions=await page.locator('#diagram [data-junction]').evaluateAll(nodes=>nodes.map(node=>({net:node.dataset.net,colour:node.getAttribute('fill'),outline:node.getAttribute('stroke')})));
 assert(junctions.length>0);for(const node of junctions){assert(initial.some(w=>w.net===node.net&&w.colour===node.colour));assert.equal(node.outline,'#e6edf3');}
 assert(await page.locator('#diagram [data-wire]:not([data-bridge-count="0"])').count()>0);
 check('25 connections retain their identities with consistent network colours, outlined junctions and isolated bridges');
 await page.mouse.move(0,0);await page.screenshot({path:new URL('schematic.png',out).pathname});
 const point=await wires.evaluateAll(paths=>{
  for(const path of paths){
   const length=path.getTotalLength(),matrix=path.getScreenCTM();
   for(const fraction of [.5,.25,.75]){const p=path.getPointAtLength(length*fraction),screen=new DOMPoint(p.x,p.y).matrixTransform(matrix);
    if(document.elementFromPoint(screen.x,screen.y)?.closest('[data-wire]')?.dataset.net===path.dataset.net)return {x:screen.x,y:screen.y,net:path.dataset.net};
   }
  }
 });
 assert(point);await page.mouse.move(point.x,point.y);
 await page.waitForFunction(()=>document.querySelector('#diagram').classList.contains('following-wire'));
 const emphasis=await wires.evaluateAll(paths=>paths.map(p=>({net:p.dataset.net,width:getComputedStyle(p).strokeWidth,opacity:getComputedStyle(p).opacity})));
 assert(emphasis.filter(v=>v.net===point.net).every(v=>v.width==='4px'&&v.opacity==='1'));
 assert(emphasis.filter(v=>v.net!==point.net).every(v=>Number(v.opacity)<.3));
 await page.screenshot({path:new URL('follow-network.png',out).pathname});
 await page.mouse.click(point.x,point.y,{button:'right'});await page.getByRole('menuitem',{name:'Disconnect link',exact:true}).click();
 assert.equal(await wires.count(),24);await page.locator('#undo').click();assert.equal(await wires.count(),25);assert.deepEqual(await colours(),initial);
 check('Hover follows the whole network; contextual disconnection and undo preserve the coloured wiring');
 await page.mouse.move(0,0);assert.equal(await page.locator('#diagram').evaluate(el=>el.classList.contains('following-wire')),false);
 await page.locator('#sim-step').click();await page.waitForFunction(()=>document.querySelector('#sim-cursor').value==='1');assert.deepEqual(await colours(),initial);
 await page.locator('#sim-prev').click();assert.deepEqual(await colours(),initial);
 check('Playback changes signal states without changing network identity colours');
 await page.locator('#export-menu > summary').click();const pending=page.waitForEvent('download');await page.locator('#svg').click();
 const stream=await (await pending).createReadStream();let svg='';for await(const chunk of stream)svg+=chunk;
 for(const colour of new Set(initial.map(v=>v.colour)))assert(svg.includes(colour));assert(svg.includes('data-junction="true"'));assert(svg.includes('data-wire-halo="true"'));
 check('Standalone SVG export preserves colours, junctions and bridge clearance');
 assert.deepEqual(errors,[]);await writeFile(new URL('browser.json',out),JSON.stringify({url:page.url(),checks,errors},null,2)+'\n');
}catch(error){await page.screenshot({path:new URL('failure.png',out).pathname});throw error;}finally{await browser.close();}
