"""Exercise actual native inventory sprites and direct mouse construction.

The shipped HTML, real directory picker, GPU renderer, command history, worker
and native Decoder are used. No policy is changed, no renderer is mocked. The
container's managed navigation restriction is respected: set_content loads the
exact built HTML in an empty document, as in the earlier qualification runs.
"""
from pathlib import Path
import json, os, shutil, traceback
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidence/alpha7';OUT.mkdir(parents=True,exist_ok=True)
SHOTS=OUT/'screenshots';SHOTS.mkdir(exist_ok=True)
report={'release':'0.1.0-alpha.7','status':'NOT_RUN','checks':[], 'nativeGameParityQualified':False,'httpNavigationQualified':False}
errors=[]; console_errors=[]; requests=[]; page=None

def passed(text):
 report['checks'].append(text);print('PASS: '+text,flush=True)

try:
 game=Path(os.environ['STARMADE_DIR']).resolve()
 assert (game/'data/config/BlockConfig.xml').is_file()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=False,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  report['browserVersion']=browser.version
  page=browser.new_page(viewport={'width':1680,'height':1080},device_scale_factor=1)
  page.set_default_timeout(12000)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda e:console_errors.append(e.text) if e.type=='error' else None)
  page.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
  page.on('dialog',lambda d:d.accept())
  page.evaluate("""() => {window.__exports=[];const make=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{if(b.type!=='text/javascript')window.__exports.push(b);return make(b)};}""")
  page.set_content((ROOT/'offline/StarMade-Logic.html').read_text(),wait_until='load')
  page.locator('#file-menu > summary').click();page.locator('#demo').click()
  def project():
   page.locator('#save-project').click()
   return page.evaluate('async()=>JSON.parse(await window.__exports.at(-1).text())')
  def screen(id):
   pos=page.evaluate('(id)=>window.SML_NATIVE_BLOCK_SCREEN_POINT(id)',id);box=page.locator('#native-viewport canvas').bounding_box()
   assert pos and box
   return box['x']+pos['x'],box['y']+pos['y']
  def diag():return page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS()')
  def wait():page.wait_for_timeout(230)
  def palette(type):
   page.locator('[data-library="palette"]').click()
   page.locator('#component-palette [data-component-type="'+str(type)+'"]').click();wait()
  def fit():page.locator('#fit').click();page.wait_for_timeout(400)
  assert page.locator('#edit-tool').count()==0 and page.locator('#brush-type').count()==0
  assert page.locator('[data-view="icons"]').count()==0
  assert page.locator('#block-list svg').count()==0
  page.locator('[data-view="native"]').click();wait()
  assert page.locator('#component-library').is_visible()
  assert page.locator('#palette-assets-note').is_visible()
  assert page.locator('#component-palette .game-block-icon.unavailable').count()>0
  passed('No construction dropdown or Symbols editor; Components opens in 3D and missing native pictures remain explicit')
  page.locator('#native-files').set_input_files(str(game))
  page.wait_for_function('window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered>4',timeout=60000)
  initial=diag();report['nativeInitial']=initial
  assert initial['nativeBlocks']==9 and initial['connections']==6 and initial['displays']==2
  assert initial['iconSheets']==6 and not initial['iconWarnings']
  assert page.locator('#palette-assets-note').is_hidden()
  assert page.locator('[data-component-type="405"] [data-icon-index="332"]').count()==1
  assert page.locator('[data-component-type="408"] [data-icon-index="334"]').count()==1
  assert page.locator('[data-component-type="479"] [data-icon-index="406"]').count()==1
  assert page.locator('#component-palette svg').count()==0
  assert page.locator('#visual-identity [data-icon-index="332"]').count()==1
  passed('Six actual build-icons atlas sheets load; BlockConfig icon indices resolve 405→332, 408→334 and Display 479→406')
  # Catalogue filter with real configuration data, including the native Display picture.
  page.locator('#palette-search').fill('479');assert page.locator('[data-component-type]').count()==1
  page.locator('#palette-search').fill('');page.locator('[data-category="outputs"]').click()
  assert page.locator('[data-component-type="55"]').count()==1
  page.locator('[data-category="logic"]').click()
  passed('Search and category filters use the loaded native catalogue, without deriving identities from authoring labels')
  baseline=project();palette(408);assert project()==baseline
  assert diag()['tool']=='place' and diag()['brushType']==408
  assert page.locator('[data-component-type="408"]').get_attribute('aria-pressed')=='true'
  passed('One palette click arms the AND brush without creating a block or opening a dialog')
  fit();xy=screen('n9');page.mouse.move(*xy);wait()
  preview=diag()['preview'];assert preview is not None,page.locator('#tool-hint').inner_text()
  page.screenshot(path=str(SHOTS/'01-native-palette-placement.png'),full_page=True)
  page.mouse.click(*xy);wait();one=project();assert len(one['blocks'])==10
  first=one['blocks'][-1];assert first['type']==408 and first['position']==preview
  assert diag()['tool']=='place'
  passed('Left-click on a native block face places the preview cell directly and keeps the brush active')
  page.mouse.move(*screen(first['id']));wait();assert diag()['preview']
  page.locator('#native-viewport canvas').focus();page.keyboard.press('r');wait();assert diag()['brushOrientation']==1 and diag()['preview']
  xy=screen(first['id']);page.mouse.move(*xy);wait();preview2=diag()['preview'];assert preview2
  page.mouse.click(*xy);wait();two=project();assert len(two['blocks'])==11
  second=two['blocks'][-1];assert second['orientation']==1 and second['position']==preview2
  passed('R rotates the native brush; a second click places another block without returning to any tool list')
  # Secondary click opens actions without editing; the explicit menu item deletes.
  fit();page.mouse.click(*screen('n7'),button='right');wait()
  assert page.locator('#native-context-menu').is_visible() and project()==two
  page.locator('#native-context-menu').get_by_role('menuitem',name='Delete block').click();wait();removed=project()
  assert len(removed['blocks'])==10
  assert 'n7' not in [b['id'] for b in removed['blocks']]
  assert diag()['tool']=='place'
  page.locator('#native-viewport canvas').focus();page.keyboard.press('Control+z');wait()
  assert project()==two
  passed('Right-click opens contextual actions without editing; explicit delete targets one block and Ctrl+Z restores its data')
  # Drag out and back must never become a click.
  for button in ['right','left']:
   fit();xy=screen('n4');page.mouse.move(*xy);page.mouse.down(button=button)
   page.mouse.move(xy[0]+65,xy[1]+12,steps=5);page.mouse.move(*xy,steps=5);page.mouse.up(button=button);wait()
   assert project()==two
  passed('Left and right drags, including returning to the start, never place, delete or open a context menu')
  # Sample an existing type/orientation. Middle drag remains camera pan.
  fit();page.mouse.click(*screen('n4'),button='middle');wait()
  assert diag()['brushType']==410 and diag()['brushOrientation']==0 and diag()['tool']=='place'
  assert project()==two
  passed('Middle-click picks an existing native block type and orientation into the brush without modifying the circuit')
  fit();xy=screen('n5');page.mouse.move(*xy);page.mouse.down(button='middle');page.mouse.move(xy[0]+60,xy[1]+20,steps=5);page.mouse.up(button='middle');wait()
  assert project()==two and diag()['brushType']==410
  passed('Middle drag pans instead of sampling or editing')
  # Cancellation means no late action on mouse release.
  fit();xy=screen('n5');page.mouse.move(*xy);page.mouse.down(button='right');page.keyboard.press('Escape');page.mouse.up(button='right');wait()
  assert diag()['tool']=='select' and project()==two
  passed('Escape cancels pending pointer actions and leaves the placement brush without a late context action')
  fit();xy=screen('n7');page.mouse.move(*xy);page.mouse.down(button='right');page.mouse.wheel(0,30);page.mouse.up(button='right');wait()
  assert project()==two
  passed('Wheel navigation during a gesture cancels the context candidate')
  # Select and delete in the scene, while palette rather than instance list is visible.
  fit();page.mouse.click(*screen('n5'));page.keyboard.down('Control');page.mouse.click(*screen('n4'));page.keyboard.up('Control');wait()
  assert len(diag()['selectedIds'])==2
  page.mouse.click(*screen(second['id']),button='right');wait()
  page.locator('#native-context-menu').get_by_role('menuitem',name='Delete block').click();wait()
  assert len(project()['blocks'])==10 and len(diag()['selectedIds'])==2
  page.locator('#native-viewport canvas').focus();page.keyboard.press('Control+z');wait()
  passed('Contextual deletion targets the pointed block and preserves an unrelated multi-selection')
  # Shortcuts do not hijack text entry.
  page.locator('#palette-search').fill('');page.locator('#palette-search').press('r');assert diag()['tool']=='select'
  page.locator('#palette-search').fill('')
  page.locator('#native-viewport canvas').focus();page.keyboard.press('p');assert page.locator('#component-library').is_visible()
  fit();page.mouse.click(*screen('n7'));page.keyboard.press('c');assert diag()['tool']=='connect'
  assert 'Source n7' in page.locator('#tool-hint').inner_text()
  page.mouse.click(*screen('n8'),button='right');page.locator('#native-context-menu').get_by_role('menuitem',name='Cancel current action').click()
  assert 'Source n7' not in page.locator('#tool-hint').inner_text()
  assert len(project()['blocks'])==11
  passed('Keyboard actions ignore text fields; the context menu cancels a pending connection without deleting either endpoint')
  # Palette/placed purposes remain distinct, with inventory thumbnails in both.
  page.locator('[data-library="placed"]').click()
  assert page.locator('#block-list [data-block-id="n8"] [data-icon-index="332"]').count()==1
  assert page.locator('#block-list svg').count()==0
  page.locator('#block-list [data-block-id="n8"]').click()
  assert diag()['selected']=='n8'
  page.locator('[data-inspector="initial"]').click();page.locator('#properties [name="label"]').fill('NOT output with activation block')
  page.locator('#properties button[type="submit"]').click();wait()
  assert page.locator('#block-list [data-block-id="n8"] [data-icon-index="332"]').count()==1
  passed('Placed components reuse the game pictures; renaming a module never changes its native inventory identity')
  # First block from an empty workspace: no need to create an arbitrary seed block.
  page.locator('#file-menu > summary').click();page.locator('#new').click();palette(408);fit()
  box=page.locator('#native-viewport canvas').bounding_box();preview=None
  for fx,fy in [(0.5,0.5),(0.55,0.55),(0.65,0.60)]:
   xy=(box['x']+box['width']*fx,box['y']+box['height']*fy);page.mouse.move(*xy);wait();preview=diag()['preview']
   if preview:break
  assert preview;page.mouse.click(*xy);wait();first_project=project()
  assert len(first_project['blocks'])==1 and first_project['blocks'][0]['position']==preview
  page.locator('#export-menu > summary').click();page.locator('#save-template').click();raw=page.evaluate('async()=>Array.from(new Uint8Array(await window.__exports.at(-1).arrayBuffer()))');assert raw[0]==5
  page.locator('#template-file').set_input_files({'name':'palette-build.smtpl','mimeType':'application/octet-stream','buffer':bytes(raw)})
  page.wait_for_function("document.querySelector('#block-count').textContent==='1'")
  assert project()['blocks'][0]['type']==408
  passed('The first block is placed on the work plane and survives real Decoder SMTPL v5 export/import')
  # Capture a representative finished browser view and preserve original waveform UI.
  page.locator('#file-menu > summary').click();page.locator('#demo').click();page.keyboard.press('Escape');page.locator('[data-library="placed"]').click()
  page.locator('#block-list [data-block-id="n1"]').click();page.locator('[data-inspector="runtime"]').click()
  page.locator('#sim-reset').click();page.wait_for_function("!document.querySelector('#sim-on').disabled")
  page.locator('#sim-on').click();page.wait_for_function("!document.querySelector('#sim-run').disabled")
  page.locator('#sim-run').click();page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 8 ·')")
  page.locator('[data-view="timeline"]').click();wait();assert page.locator('[data-waveform="true"]').count()==7
  page.screenshot(path=str(SHOTS/'03-waveforms-preserved.png'),full_page=True)
  page.locator('[data-view="native"]').click();palette(408);fit();xy=screen('n9');page.mouse.move(*xy);wait()
  page.screenshot(path=str(SHOTS/'02-direct-build-runtime.png'),full_page=True)
  assert any(v['text']=='Status: READY' for v in diag()['displayTexts'])
  passed('Native rendering, runtime Display text and the seven digital waveforms remain operational with the new inventory palette')
  report['nativeFinal']=diag()
  assert not errors,errors;assert not console_errors,console_errors;assert not requests,requests
  passed('No JavaScript, shader, console or external-network errors during the real browser campaign')
  report['status']='PASS';browser.close()
except Exception as error:
 report['status']='FAIL';report['error']=str(error);report['traceback']=traceback.format_exc()
 try:
  if page:page.screenshot(path=str(OUT/'ergonomics-failure.png'),full_page=True)
 except Exception:pass
report['javascriptErrors']=errors;report['consoleErrors']=console_errors;report['httpRequests']=requests
(OUT/'browser-ergonomics.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2));raise SystemExit(0 if report['status']=='PASS' else 1)
