"""Exercise the actual bundled offline workbench and capture reproducible screenshots.

The self-contained HTML is loaded into an empty Chromium document via set_content.
No managed browser policy is changed. HTTP navigation/SDK compatibility are separate
campaigns and are not inferred from this test. No renderer or simulator is mocked.
"""
from pathlib import Path
import os,json,shutil
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidence/screenshots';OUT.mkdir(parents=True,exist_ok=True)
report={'release':'0.1.0-alpha.7','mode':'offline HTML in Chromium empty document','status':'NOT_RUN','checks':[],'httpNavigationQualified':False,'nativeGameQualified':False,'native3D':False}
errors=[];requests=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1680,'height':1080},device_scale_factor=1)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
  # Observe downloads as produced Blobs without claiming OS-level disk persistence.
  page.evaluate("""() => {window.__exports=[];const original=URL.createObjectURL.bind(URL);URL.createObjectURL=(blob)=>{if(blob.type!=='text/javascript')window.__exports.push(blob);return original(blob);};} """)
  page.set_content((ROOT/'offline/StarMade-Logic.html').read_text(),wait_until='load')
  page.locator('#file-menu > summary').click();page.locator('#demo').click()
  assert page.locator('#block-list button').count()==9
  assert page.locator('#diagram [data-block-id]').count()==9
  assert page.locator('#diagram [data-block-id="n8"] [data-symbol]').get_attribute('data-symbol')=='activation'
  assert page.locator('#diagram [data-block-id="n4"] [data-texture-id]').get_attribute('data-texture-id')=='433'
  assert page.locator('#diagram [data-block-id="n3"] [data-visual-status]').get_attribute('data-visual-status')=='missing-symbol'
  report['checks'].append('Initial smooth SVG geometry, correct block identities and explicit missing Display glyph')
  page.locator('[data-inspector="runtime"]').click();page.locator('#sim-reset').click()
  page.wait_for_function("!document.querySelector('#sim-on').disabled")
  page.locator('#sim-on').click();page.wait_for_function("!document.querySelector('#sim-step').disabled")
  page.locator('#sim-step').click();page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 1 ·')")
  assert page.locator('#diagram [data-block-id="n1"] [data-texture-id]').get_attribute('data-texture-id')=='427'
  assert page.locator('#block-list [data-block-id="n1"]').get_attribute('data-active')=='true'
  page.locator('#sim-run').click();page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 8 ·')")
  page.locator('#block-list [data-block-id="n3"]').click()
  assert page.locator('#runtime-text').input_value()=='Status: READY'
  assert page.locator('#properties [name="initial"]').input_value()=='Status:'
  report['checks'].append('Real dedicated browser worker: Display write, delayed propagation, synchronized colors, initial text preserved')
  page.screenshot(path=str(OUT/'01-schematic-runtime.png'),full_page=True)
  page.locator('#export-menu > summary').click();page.locator('#svg').click()
  payload=page.evaluate('async () => await window.__exports.at(-1).text()')
  (ROOT/'evidence/browser-export.svg').write_text(payload)
  assert 'data-texture-id="428"' in payload and '<image' not in payload and 'data-block-id="n1"' in payload
  report['checks'].append('SVG construction export uses initial state and embedded vector shapes, not the live DOM')
  page.locator('#save-project').click()
  saved=page.evaluate('async () => await window.__exports.at(-1).text()')
  saved_data=json.loads(saved)
  assert saved_data['blocks'][0]['active'] is False
  assert saved_data['texts'][1]['initial']=='Status:'
  page.locator('#file-menu > summary').click();page.locator('#new').click();assert page.locator('#block-list button').count()==0
  page.locator('#project-file').set_input_files({'name':'roundtrip.smlogic.json','mimeType':'application/json','buffer':saved.encode()})
  page.wait_for_function("document.querySelectorAll('#block-list button').length===9")
  # Re-run the same real worker scenario after import.
  page.locator('#sim-reset').click();page.wait_for_function("!document.querySelector('#sim-on').disabled")
  page.locator('#sim-on').click();page.wait_for_function("!document.querySelector('#sim-run').disabled")
  page.locator('#sim-run').click();page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 8 ·')")
  report['checks'].append('Project download content, New and import round trip preserve saved initial state')
  # Label edits do not change native identity or reset a simulated circuit.
  page.locator('#block-list [data-block-id="n8"]').click();page.locator('[data-inspector="initial"]').click()
  page.locator('#properties [name="label"]').fill('AND output renamed')
  page.locator('#properties button[type="submit"]').click()
  assert page.locator('#diagram [data-block-id="n8"] [data-symbol]').get_attribute('data-symbol')=='activation'
  assert 'Step 8 ·' in page.locator('#sim-time').inner_text()
  page.locator('#undo').click()
  report['checks'].append('Rename/undo preserve icon identity and simulation state')
  # Smooth symbols keep native curves at increased UI scale.
  page.locator('#zoom-in').click();page.locator('#zoom-in').click();page.locator('#fit').click()
  page.locator('[data-view="layer"]').click();page.select_option('#layer-select','3')
  assert page.locator('#diagram [data-block-id]').count()==6
  page.locator('#diagram [data-block-id="n5"]').click()
  assert '667' in page.locator('#visual-identity').inner_text()
  assert page.locator('#properties [name="x"]').input_value()=='2'
  page.screenshot(path=str(OUT/'02-physical-layer.png'),full_page=True)
  report['checks'].append('Physical layer selection is synchronized and does not move blocks')
  page.locator('[data-view="timeline"]').click()
  text=page.locator('#diagram').inner_text()
  assert '#8' in text and '14 ticks' in text and 'not elapsed time' in text
  page.screenshot(path=str(OUT/'03-event-timeline.png'),full_page=True)
  report['checks'].append('Causal timeline keeps event identities and ideal timestamps')
  assert page.locator('[data-view="icons"]').count()==0
  assert page.locator('#symbol-gallery').count()==0
  assert page.locator('[data-waveform="true"]').count()==7
  report['checks'].append('No Symbols tab; digital lanes use step waveforms, not ON/OFF cells')
  page.locator('[data-view="schematic"]').click()
  # Add a supported gate and ensure a physical edit invalidates old simulation.
  page.locator('#add').click();page.locator('#add-palette button[data-type="408"]').click()
  assert page.locator('#block-list button').count()==10
  assert 'No active session' in page.locator('#sim-time').inner_text()
  assert page.locator('#diagram .current [data-symbol]').get_attribute('data-symbol')=='and'
  page.locator('#undo').click();assert page.locator('#block-list button').count()==9
  report['checks'].append('Block palette edits/undo work; physical topology edits invalidate the simulation')
  # Dragging a schematic node changes layout only; physical coordinates remain intact.
  page.locator('[data-inspector="initial"]').click()
  node=page.locator('#diagram [data-block-id="n1"]');box=node.bounding_box()
  page.mouse.move(box['x']+70,box['y']+20);page.mouse.down();page.mouse.move(box['x']+105,box['y']+55,steps=5);page.mouse.up()
  assert page.locator('#properties [name="x"]').input_value()=='0'
  assert page.locator('#properties [name="y"]').input_value()=='0'
  assert 'Modified' in page.locator('#dirty').inner_text()
  report['checks'].append('Diagram dragging moves layout only, not physical coordinates')
  page.set_viewport_size({'width':980,'height':900})
  assert page.locator('#block-list button').count()==9
  page.screenshot(path=str(OUT/'05-compact-workbench.png'),full_page=True)
  report['checks'].append('Compact-width workbench remains usable')
  assert errors==[],errors
  assert requests==[],requests
  report['checks'].append('No JavaScript errors and no HTTP/CDN requests in the offline campaign')
  report['status']='PASS';report['browserVersion']=browser.version;browser.close()
except Exception as e:
 report['status']='FAIL';report['error']=str(e);import traceback;report['traceback']=traceback.format_exc()
report['javascriptErrors']=errors;report['networkRequests']=requests
(ROOT/'evidence/browser-offline.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
raise SystemExit(0 if report['status']=='PASS' else 1)
