"""Qualify the real local-folder native GPU view, portable SMTPL and waveforms.

Run under a display, e.g. `xvfb-run -a python tools/browser-native.py` on Linux.
No browser policy is changed. The actual packaged HTML, actual user-selected
files, actual StarMade-3D shaders and actual Decoder execute without mocks.
STARMADE_DIR must point to a matching installation; missing inputs fail loudly.
"""
from pathlib import Path
import base64, json, os, shutil, traceback
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidence/alpha7'; OUT.mkdir(parents=True,exist_ok=True)
SHOTS=ROOT/'evidence/screenshots'; SHOTS.mkdir(parents=True,exist_ok=True)
report={'release':'0.1.0-alpha.7','status':'NOT_RUN','mode':'packaged offline HTML; selected real game folder; headed Chromium GPU','checks':[], 'nativeGameParityQualified':False,'httpNavigationQualified':False}
errors=[]; console_errors=[]; requests=[]; page=None; browser=None
try:
 game=Path(os.environ['STARMADE_DIR']).resolve()
 assert (game/'data/config/BlockConfig.xml').is_file(), 'Missing native game configuration'
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=False,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  report['browserVersion']=browser.version
  page=browser.new_page(viewport={'width':1680,'height':1080},device_scale_factor=1)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda e:console_errors.append(e.text) if e.type=='error' else None)
  page.on('request',lambda req:requests.append(req.url) if req.url.startswith(('http:','https:')) else None)
  page.evaluate("""() => {window.__exports=[];const original=URL.createObjectURL.bind(URL);URL.createObjectURL=blob=>{if(blob.type!=='text/javascript')window.__exports.push(blob);return original(blob);};}""")
  page.set_content((ROOT/'offline/StarMade-Logic.html').read_text(),wait_until='load')
  page.locator('#file-menu > summary').click();page.locator('#demo').click()
  assert page.locator('[data-view="icons"]').count()==0
  assert page.locator('#symbol-gallery').count()==0
  assert page.locator('#diagram [data-block-id="n8"] [data-symbol]').get_attribute('data-symbol')=='activation'
  report['checks'].append('No Symbols tab or editor; block 405 keeps the activation symbol even when named Memory output')
  page.locator('[data-view="native"]').click()
  page.wait_for_function("document.querySelector('#native-message').textContent.includes('Choose game folder')")
  assert page.locator('#native-viewport canvas').count()==0
  report['checks'].append('Missing game resources are explicit; no generic replacement cubes')
  page.locator('#native-files').set_input_files(str(game))
  page.wait_for_function("window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered>4",timeout=45000)
  page.locator('[data-library="placed"]').click()
  initial=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS()')
  assert initial['nativeBlocks']==9 and initial['connections']==6 and initial['displays']==2, initial
  assert initial['three']=='164' and not initial['shaderErrors'], initial
  assert initial['catalogueBlocks']>1000
  assert page.locator('#native-viewport canvas').get_attribute('data-renderer')=='StarMade-3D'
  report['initialNativeDiagnostics']=initial
  report['checks'].append('Actual StarMade-3D pipeline compiles native shaders and renders 9 blocks, 6 octagonal links and 2 native Display panels')
  page.locator('[data-inspector="runtime"]').click()
  page.locator('#block-list [data-block-id="n1"]').click()
  page.locator('#sim-reset').click();page.wait_for_function("!document.querySelector('#sim-on').disabled")
  page.locator('#sim-on').click();page.wait_for_function("!document.querySelector('#sim-run').disabled")
  page.locator('#sim-run').click();page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 8 ·')")
  page.wait_for_timeout(400)
  runtime=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS()')
  assert any(s['blockId']=='n3' and s['text']=='Status: READY' for s in runtime['displayTexts']),runtime
  assert runtime['nativeBlocks']==9 and runtime['connections']==6
  page.locator('#fit').click();page.wait_for_timeout(400)
  page.screenshot(path=str(SHOTS/'04-native-3d-overview.png'),full_page=True)
  report['checks'].append('Live simulation updates actual native block state textures and Display text without duplicating scene objects')
  page.locator('#block-list [data-block-id="n3"]').click()
  assert page.locator('#runtime-text').input_value()=='Status: READY'
  assert page.locator('#properties [name="initial"]').input_value()=='Status:'
  page.locator('#native-focus').click();page.wait_for_timeout(500)
  page.screenshot(path=str(SHOTS/'05-native-display-focus.png'),full_page=True)
  report['checks'].append('2D selection focuses native Display with runtime text; initial saved content stays unchanged')
  page.locator('#native-links').uncheck();assert page.evaluate('!window.SML_NATIVE_VIEW_DIAGNOSTICS().connectionsVisible')
  page.locator('#native-links').check();assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().connectionsVisible')
  report['checks'].append('Native connection visibility toggle controls the actual tube group')
  page.locator('#fit').click();page.wait_for_timeout(500)
  pos=page.evaluate("window.SML_NATIVE_BLOCK_SCREEN_POINT('n5')")
  box=page.locator('#native-viewport canvas').bounding_box()
  page.mouse.click(box['x']+pos['x'],box['y']+pos['y'])
  assert page.evaluate("window.SML_NATIVE_VIEW_DIAGNOSTICS().selected==='n5'")
  assert page.locator('#block-list [data-block-id="n5"]').get_attribute('aria-selected')=='true'
  report['checks'].append('Actual raycast picking synchronizes stable block identity with the 2D list and inspector')
  page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.mouse.move(box['x']+box['width']/2+50,box['y']+box['height']/2+20,steps=5);page.mouse.up();page.mouse.wheel(0,120)
  assert page.locator('#properties [name="x"]').input_value()=='2'
  assert page.locator('#properties [name="y"]').input_value()=='3'
  page.locator('#fit').click();page.wait_for_timeout(500)
  report['checks'].append('Native orbit and zoom do not move physical blocks')
  page.locator('#export-menu > summary').click();page.locator('#svg').click();page.wait_for_timeout(200)
  raw=page.evaluate("async()=>Array.from(new Uint8Array(await window.__exports.at(-1).arrayBuffer()))")
  assert bytes(raw).startswith(b'\x89PNG\r\n\x1a\n') and len(raw)>10000
  (OUT/'native-canvas-export.png').write_bytes(bytes(raw))
  report['checks'].append('Native PNG export contains the real rendered canvas')
  page.locator('[data-view="timeline"]').click();page.wait_for_timeout(200)
  frames=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered');page.wait_for_timeout(250)
  assert page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered')==frames
  assert page.locator('#diagram [data-waveform="true"]').count()==7
  assert page.locator('#diagram').inner_text().count('14 ticks')>=2
  page.locator('#block-list [data-block-id="n6"]').click()
  page.screenshot(path=str(SHOTS/'06-signals-reference-restored.png'),full_page=True)
  report['checks'].append('Native rendering suspends when hidden; Signals restores seven digital step lanes with distinct same-time events')
  page.locator('#export-menu > summary').click();page.locator('#save-template').click()
  raw=page.evaluate("async()=>Array.from(new Uint8Array(await window.__exports.at(-1).arrayBuffer()))")
  assert bytes(raw)[0]==5
  (OUT/'browser-export.smtpl').write_bytes(bytes(raw))
  native=page.evaluate("""(data)=>{const t=SML_BROWSER_DECODER.parseSmtpl(new Uint8Array(data));return {count:t.pieces.length,texts:[...t.texts.values()]};}""",raw)
  assert native['count']==9 and 'Status:' in native['texts'] and 'Status: READY' not in native['texts']
  report['checks'].append('Real browser Decoder exports SMTPL v5 with all nine blocks and initial texts, not runtime mutations')
  page.locator('#template-file').set_input_files({'name':'roundtrip.smtpl','mimeType':'application/octet-stream','buffer':bytes(raw)})
  page.wait_for_function("document.querySelectorAll('#block-list button').length===9")
  page.wait_for_function("document.querySelector('#sim-time').textContent.includes('No active session')",timeout=10000)
  page.locator('[data-view="native"]').click();page.wait_for_function("window.SML_NATIVE_VIEW_DIAGNOSTICS().rendered>"+str(frames))
  last=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS()');assert last['nativeBlocks']==9 and last['displays']==2
  report['checks'].append('Native SMTPL re-import reconstructs the scene and invalidates the old simulation')
  page.locator('#sim-reset').click();page.wait_for_function("!document.querySelector('#sim-on').disabled")
  page.locator('#sim-on').click();page.wait_for_function("!document.querySelector('#sim-run').disabled");page.locator('#sim-run').click();page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 8 ·')")
  page.locator('[data-view="schematic"]').click()
  page.screenshot(path=str(SHOTS/'07-schematic-current.png'),full_page=True)
  report['checks'].append('Re-imported circuit still executes the Display and delay scenario')
  report['finalNativeDiagnostics']=page.evaluate('window.SML_NATIVE_VIEW_DIAGNOSTICS()')
  assert not errors,errors
  assert not console_errors,console_errors
  assert not requests,requests
  report['checks'].append('Zero JavaScript errors, shader errors or HTTP/CDN requests in the offline native campaign')
  report['status']='PASS';browser.close()
except Exception as exc:
 report['status']='FAIL';report['error']=str(exc);report['traceback']=traceback.format_exc()
 try:
  if page:page.screenshot(path=str(OUT/'native-failure.png'),full_page=True)
 except Exception:pass
report['javascriptErrors']=errors;report['consoleErrors']=console_errors;report['networkRequests']=requests
(OUT/'browser-native.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2));raise SystemExit(0 if report['status']=='PASS' else 1)
