/** @fileoverview Direct Play/Next initialization and non-destructive resume in Chromium. */
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(root,'evidence/direct-play');await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,args:['--no-sandbox','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1400,height:1000}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
const check=s=>{checks.push(s);console.log('PASS:',s);};
const open=async()=>{
  if(process.env.STARMADE_LOGIC_URL)await page.goto(process.env.STARMADE_LOGIC_URL,{waitUntil:'load'});
  else {await page.goto('about:blank');await page.setContent(await readFile(path.join(root,'offline/StarMade-Logic.html'),'utf8'),{waitUntil:'load'});}
};
const step=()=>page.locator('#sim-cursor').inputValue().then(Number);
const tail=()=>page.locator('#sim-cursor').getAttribute('max').then(Number);
try{
  await open();assert.equal(await page.locator('#sim-run').isEnabled(),true);assert.equal(await page.locator('#sim-step').isEnabled(),true);
  await page.locator('#sim-run').click();await page.waitForFunction(()=>Number(document.querySelector('#sim-cursor').value)>=3);
  await page.locator('#sim-pause').click();const at=await step(),recorded=await tail();
  assert(at>=3);await page.locator('#sim-prev').click();assert.equal(await step(),at-1);
  await page.locator('#sim-run').click();await page.locator('#sim-pause').click();
  assert.equal(await step(),at);assert.equal(await tail(),recorded);
  check('Play starts without Reset; Pause/Previous/Play replays retained history without resetting it');
  await page.locator('#sim-reset').click();await page.waitForFunction(()=>document.querySelector('#sim-status').textContent==='Rail contact preview');
  assert.equal(await step(),0);assert.equal(await tail(),0);assert.equal(await page.locator('#sim-pause').isDisabled(),true);
  check('Reset explicitly clears playback and returns to the initial state without starting playback');

  await open();await page.locator('#sim-step').click();await page.waitForFunction(()=>document.querySelector('#sim-cursor').value==='1');
  assert.equal(await tail(),1);assert.equal(await page.locator('#sim-pause').isDisabled(),true);
  await page.waitForTimeout(450);assert.equal(await step(),1);
  check('Next step initializes the session and processes exactly one activation');
  await page.locator('#properties [name="active"]').check();await page.locator('#properties button[type="submit"]').click();
  assert.equal(await page.locator('#sim-time').innerText(),'No active session');assert.equal(await page.locator('#sim-run').isEnabled(),true);
  await page.locator('#sim-run').click();await page.waitForFunction(()=>Number(document.querySelector('#sim-cursor').value)>=1);await page.locator('#sim-pause').click();
  check('After a circuit edit, Play initializes from the edited project without requiring Reset');

  await open();await page.evaluate(()=>{document.querySelector('#sim-run').click();document.querySelector('#sim-pause').click();});
  await page.waitForFunction(()=>document.querySelector('#sim-status').textContent==='Rail contact preview');
  await page.waitForTimeout(450);assert.equal(await step(),0);assert.equal(await tail(),0);
  check('Pause during worker initialization prevents automatic activation afterwards');
  await page.locator('#file-menu > summary').click();await page.locator('#new').click();
  assert.equal(await page.locator('#sim-run').isDisabled(),true);assert.equal(await page.locator('#sim-step').isDisabled(),true);
  check('An empty project does not enable playback');
  assert.deepEqual(errors,[]);await writeFile(path.join(out,'browser.json'),JSON.stringify({status:'PASS',checks,errors},null,2)+'\n');
}catch(e){await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});throw e;}finally{await browser.close();}
