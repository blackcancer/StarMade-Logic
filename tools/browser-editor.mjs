/** @fileoverview Browser acceptance of the direct native 3D editor and expanded workspace. */
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PACKAGE??'playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const game=process.env.STARMADE_DIR;
if(!game)throw new Error('STARMADE_DIR must name the installed game');
const output=path.join(root,'evidence/editor');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:false,
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1});
const errors=[],requests=[],checks=[];
page.on('pageerror',error=>errors.push(String(error)));
page.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url());});
page.on('dialog',dialog=>dialog.accept());
const check=message=>{checks.push(message);process.stdout.write('PASS: '+message+'\n');};
const diagnostics=()=>page.evaluate(()=>globalThis.SML_NATIVE_VIEW_DIAGNOSTICS());
const point=async id=>{const p=await page.evaluate(id=>globalThis.SML_NATIVE_BLOCK_SCREEN_POINT(id),id);
  const box=await page.locator('#native-viewport canvas').boundingBox();assert(p&&box);return {x:box.x+p.x,y:box.y+p.y};};
try{
  await page.setContent(await readFile(path.join(root,'offline/StarMade-Logic.html'),'utf8'),{waitUntil:'load'});
  await page.locator('#file-menu > summary').click();await page.locator('#demo').click();
  await page.locator('[data-view="native"]').click();
  await page.locator('#native-files').setInputFiles(game);
  await page.waitForFunction(()=>globalThis.SML_NATIVE_VIEW_DIAGNOSTICS()?.rendered>4,{timeout:60000});
  assert.equal(await page.locator('#block-count').innerText(),'9');
  await page.locator('#fit').click();
  check('Native game resources and example construction render');

  await page.mouse.click(...Object.values(await point('n4')),{button:'right'});
  assert(await page.locator('#native-context-menu').isVisible());
  assert.equal(await page.locator('#block-count').innerText(),'9');
  await page.locator('#native-context-menu').getByRole('menuitem',{name:'Select block'}).click();
  assert.equal((await diagnostics()).selected,'n4');
  check('Right-click opens block actions without deleting; selection works from the menu');

  await page.locator('#native-viewport canvas').focus();await page.keyboard.press('Delete');
  assert.equal(await page.locator('#block-count').innerText(),'8');
  await page.keyboard.press('Control+z');assert.equal(await page.locator('#block-count').innerText(),'9');
  check('Delete removes the selected block; Ctrl+Z restores it');

  await page.locator('[data-library="palette"]').click();
  await page.locator('#component-palette [data-component-type="408"]').click();
  assert.equal((await diagnostics()).tool,'place');
  await page.locator('#fit').click();
  const target=await point('n9');await page.mouse.move(target.x,target.y);
  await page.waitForFunction(()=>Boolean(globalThis.SML_NATIVE_VIEW_DIAGNOSTICS()?.preview));
  await page.mouse.click(target.x,target.y);
  assert.equal(await page.locator('#block-count').innerText(),'10');
  await page.locator('#native-viewport canvas').focus();await page.keyboard.press('Escape');
  assert.equal((await diagnostics()).tool,'select');
  check('Choosing a component arms placement directly; Escape returns to selection');

  await page.locator('#fit').click();
  await page.mouse.click(...Object.values(await point('n7')),{button:'right'});
  await page.locator('#native-context-menu').getByRole('menuitem',{name:'Connect from block',exact:true}).click();
  assert.equal((await diagnostics()).tool,'connect');
  await page.mouse.click(...Object.values(await point('n8')));
  assert.equal((await diagnostics()).tool,'select');
  assert.match(await page.locator('#message').innerText(),/Connect n7/);
  await page.locator('#native-viewport canvas').focus();await page.keyboard.press('Control+z');
  check('Context connection uses source then target and returns to direct selection');

  const empty=await page.locator('#native-viewport canvas').boundingBox();
  await page.mouse.click(empty.x+12,empty.y+12);
  assert.equal((await diagnostics()).selected,null);
  await page.mouse.click(...Object.values(await point('n4')));
  await page.locator('#native-viewport canvas').focus();await page.keyboard.press('Shift+F10');
  assert(await page.locator('#native-context-menu').isVisible());
  await page.keyboard.press('Escape');
  check('Empty click clears selection and Shift+F10 opens the keyboard context menu');

  const before=await page.locator('#native-viewport canvas').boundingBox();
  await page.locator('#native-expand').click();
  const after=await page.locator('#native-viewport canvas').boundingBox();
  assert(after.width>before.width+300&&after.height>before.height+150,{before,after});
  await page.locator('#native-palette-toggle').click();
  assert(await page.locator('.library').isVisible());
  await page.locator('#native-inspector-toggle').click();
  assert(await page.locator('.inspector').isVisible());
  await page.screenshot({path:path.join(output,'native-editor-expanded.png')});
  await page.keyboard.press('Alt+Enter');assert(!(await page.locator('body').getAttribute('class'))?.includes('native-expanded'));
  check('Expanded 3D occupies the viewport while palette and inspector remain available');

  await page.locator('#fit').click();await page.mouse.click(...Object.values(await point('n4')),{button:'right'});
  await page.locator('#native-context-menu').getByRole('menuitem',{name:'Duplicate block…'}).click();
  assert(await page.locator('#duplicate-dialog').isVisible());
  await page.locator('#close-duplicate').click();
  assert.equal(await page.locator('#block-count').innerText(),'10');
  check('Context duplicate action opens the existing validated copy workflow');

  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  await writeFile(path.join(output,'browser-editor.json'),JSON.stringify({status:'PASS',checks,errors,requests},null,2)+'\n');
}catch(error){
  await page.screenshot({path:path.join(output,'browser-editor-failure.png')}).catch(()=>{});
  await writeFile(path.join(output,'browser-editor.json'),JSON.stringify({status:'FAIL',checks,error:String(error),errors,requests},null,2)+'\n');
  throw error;
}finally{await browser.close();}
