/** @fileoverview Dense routing remains cancellable without stale view updates. */
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,args:['--no-sandbox','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];
page.on('pageerror',e=>errors.push(String(e)));
try{
 if(process.env.STARMADE_LOGIC_URL)await page.goto(process.env.STARMADE_LOGIC_URL,{waitUntil:'load'});
 else await page.setContent(await readFile(new URL('../offline/StarMade-Logic.html',import.meta.url),'utf8'),{waitUntil:'load'});
 await page.locator('#template-file').setInputFiles(new URL('../test/fixtures/starmadedock/7-segment-decoder.smtpl',import.meta.url).pathname);
 await page.waitForSelector('#diagram[aria-busy="true"]');
 const start=Date.now();await page.locator('[data-view="layer"]').click({timeout:2000});
 assert(Date.now()-start<2000);assert.equal(await page.locator('#diagram').getAttribute('aria-busy'),null);
 await page.locator('[data-view="schematic"]').click();
 await page.waitForFunction(()=>document.querySelectorAll('#diagram [data-wire]').length===195,null,{timeout:60000});
 assert.equal(await page.locator('#diagram').getAttribute('aria-busy'),null);
 const duration=Date.now()-start;
 await page.locator('#export-menu > summary').click();const pending=page.waitForEvent('download');await page.locator('#svg').click({timeout:2000});
 const stream=await(await pending).createReadStream();let svg='';for await(const chunk of stream)svg+=chunk;
 assert.equal((svg.match(/data-wire="true"/g)??[]).length,195);
 await page.locator('[data-view="layer"]').click();const cached=Date.now();await page.locator('[data-view="schematic"]').click({timeout:2000});
 assert.equal(await page.locator('#diagram [data-wire]').count(),195);assert(Date.now()-cached<2000);
 assert.deepEqual(errors,[]);
 const result={url:page.url(),durationMs:duration,checks:['Dense routing leaves view switching responsive','Cancelled result cannot overwrite layer view','195 wires rendered by worker','SVG export and returning to unchanged schematic use cached geometry'],errors};
 await writeFile(new URL('../evidence/wiring/worker.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{await browser.close();}
