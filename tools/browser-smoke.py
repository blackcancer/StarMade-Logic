"""Optional real-browser smoke check for StarMade-Logic.

Requires Python and the playwright package plus a locally installed Chromium.
Set CHROMIUM_PATH and BROWSER_TEST_PORT when needed. No browser policy is changed.
This harness reports blocked navigation separately from assertion failures.
"""
import json,os,subprocess,time,urllib.request,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
port=int(os.environ.get('BROWSER_TEST_PORT','3852'))
base=f'http://127.0.0.1:{port}'
executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
if not executable: raise RuntimeError('Set CHROMIUM_PATH to your installed Chromium executable.')
report={'release':'0.1.0-alpha.4','campaign':'real Chromium DOM and worker smoke','status':'NOT_RUN','checks':[],'nativeGameQualified':False}
log=open(root/'evidence/browser-server.txt','w')
server=subprocess.Popen(['node','scripts/start.mjs'],cwd=root,env={**os.environ,'PORT':str(port)},stdout=log,stderr=subprocess.STDOUT)
try:
    for _ in range(30):
        try:
            report['httpStatus']=json.loads(urllib.request.urlopen(base+'/api/status',timeout=1).read());break
        except Exception: time.sleep(.1)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=executable,headless=True,args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1600,'height':1050})
        page.goto(base+'/',wait_until='domcontentloaded',timeout=10000)
        page.locator('#file-menu > summary').click();page.locator('#demo').click()
        report['checks'].append('workbench navigation')
        page.locator('[data-inspector="runtime"]').click()
        page.locator('#sim-reset').click()
        page.wait_for_function("!document.querySelector('#sim-on').disabled",timeout=5000)
        page.locator('#sim-on').click()
        page.wait_for_function("!document.querySelector('#sim-step').disabled",timeout=5000)
        page.locator('#sim-step').click()
        page.wait_for_function("document.querySelector('#sim-time').textContent.startsWith('Step 1 ·')",timeout=5000)
        page.locator('#block-list button[data-block-id="n3"]').click()
        assert page.locator('#runtime-text').input_value()=='Status: READY'
        report['checks'].append('module worker copied Display text after one step')
        page.locator('#sim-run').click()
        page.wait_for_function("document.querySelector('#sim-time').textContent.includes('0 pending')",timeout=5000)
        report['checks'].append('bounded playback drained pending events')
        page.screenshot(path=str(root/'evidence/browser-workbench.png'),full_page=True)
        browser.close()
        report['status']='PASS'
except Exception as exc:
    report['status']='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(exc) else 'FAIL'
    report['error']=str(exc)
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill();server.wait()
    log.close()
    (root/'evidence/browser-attempt.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))

raise SystemExit(0 if report["status"]=="PASS" else 2 if report["status"]=="BLOCKED" else 1)
