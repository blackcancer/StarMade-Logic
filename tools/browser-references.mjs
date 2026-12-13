/** @fileoverview Electrical contacts and editable reference acceptance in the real workbench. */
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {defaultRailClock} from '../src/projects/DefaultRailClock.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const out=new URL('../evidence/references/',import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,args:['--no-sandbox','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[],checks=[];
// Exercise the real download fallback; native OS save dialogs are outside Playwright.
await page.addInitScript(()=>{delete window.showSaveFilePicker;});
page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
const check=s=>{checks.push(s);console.log('PASS:',s);};
const symbol=id=>page.locator(`#diagram [data-block-id="${id}"]`);
const ref=id=>symbol(id).locator('[data-reference]').textContent();
try{
 if(process.env.STARMADE_LOGIC_URL)await page.goto(process.env.STARMADE_LOGIC_URL,{waitUntil:'load'});
 else await page.setContent(await readFile(new URL('../offline/StarMade-Logic.html',import.meta.url),'utf8'),{waitUntil:'load'});
 assert.equal(await ref('n2'),'CLK2');assert.equal(await ref('n14'),'SW14');assert.equal(await ref('n6'),'RL6');
 for(const [id,input,output] of [['n14','translate(48,50)','translate(69,50)'],['n6','translate(29,41)','translate(87,41)']]){
  assert.equal(await symbol(id).locator('[data-port="input"]').count(),1);
  assert.equal(await symbol(id).locator('[data-port="input"]').getAttribute('transform'),input);
  assert.equal(await symbol(id).locator('[data-port="output"]').getAttribute('transform'),output);
 }
 assert.equal(await symbol('n22').locator('[data-port="output"]').getAttribute('transform'),'translate(75,41)');
 check('Family references and switch/activation/rail contacts lie on their symbols');
 await page.locator('#block-list [data-block-id="n14"]').click();await page.keyboard.press('F2');
 const field=page.locator('#properties [name="label"]');assert(await field.evaluate(el=>el===document.activeElement));
 await field.fill('START');await field.press('Enter');assert.equal(await ref('n14'),'START');
 assert.equal(await page.locator('#block-list [data-block-id="n14"] .block-words > span').textContent(),'START');
 await page.locator('#undo').click();assert.equal(await ref('n14'),'SW14');await page.locator('#redo').click();assert.equal(await ref('n14'),'START');
 await page.locator('[data-view="layer"]').click();assert.match(await symbol('n14').getAttribute('aria-label'),/^START · /);
 await page.locator('[data-view="timeline"]').click();assert.equal(await symbol('n14').locator('text').first().textContent(),'START');
 check('F2 renaming is reflected in Placed, schematic, Layer and Signals with undo/redo');
 await page.locator('[data-view="schematic"]').click();
 await symbol('n14').click({button:'right'});await page.getByRole('menuitem',{name:'Rename reference…'}).click();
 await field.fill('CLK2');await field.press('Enter');assert.equal(await ref('n14'),'START');assert.match(await page.locator('#message').textContent(),/already used/);
 await field.fill('');await field.press('Enter');assert.equal(await ref('n14'),'SW14');
 await page.keyboard.press('Tab');await page.locator('#block-list [data-block-id="n14"]').click();await page.keyboard.press('F2');await field.fill('START');await field.press('Enter');
 check('Contextual rename rejects a duplicate; an empty reference restores the automatic name');
 const saved=page.waitForEvent('download');await page.locator('#save-project').click();const stream=await (await saved).createReadStream();let json='';for await(const chunk of stream)json+=chunk;
 const data=JSON.parse(json);assert.equal(data.blocks.find(b=>b.id==='n14').label,'START');assert.deepEqual(data.connections,defaultRailClock().snapshot().connections);
 await page.locator('#project-file').setInputFiles({name:'renamed.smlogic.json',mimeType:'application/json',buffer:Buffer.from(json)});
 await page.waitForFunction(()=>document.querySelector('#diagram [data-block-id="n14"] [data-reference]')?.textContent==='START');
 check('Saved project restores the renamed reference and existing block identity');
 await page.locator('#block-list [data-block-id="n14"]').click();await page.keyboard.press('Control+d');
 await page.locator('#duplicate-form [name="dx"]').fill('-2');await page.locator('#duplicate-form [name="dy"]').fill('0');await page.locator('#duplicate-form [name="dz"]').fill('1');
 await page.locator('#duplicate-form button[type="submit"]').click();
 assert.equal(await ref('n14'),'START');assert.equal(await ref('n69'),'SW69');
 await page.locator('#undo').click();assert.equal(await symbol('n69').count(),0);assert.equal(await ref('n14'),'START');
 check('Duplicating a named switch assigns the copy its own automatic reference and preserves undo');
 await page.mouse.move(0,0);await page.keyboard.press('Escape');await page.screenshot({path:new URL('schematic.png',out).pathname});
 assert.deepEqual(errors,[]);
 await writeFile(new URL('browser.json',out),JSON.stringify({checks,errors:errors},null,2)+'\n');
}catch(error){await page.screenshot({path:new URL('failure.png',out).pathname});throw error;}finally{await browser.close();}
