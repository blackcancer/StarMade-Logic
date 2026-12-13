# Qualification — 0.1.0-alpha.4

Date: 2026-09-23. This document records executed evidence for this archive. It is
**not** a native-game compatibility certificate and does not certify a 3D renderer.

## Baseline and scope

The executable baseline is the supplied `0.1.0-alpha.2` source archive. Alpha.3
screenshots were available, but its program archive was not recovered. The new
layer/timeline implementations, icon integration and offline build were developed
and tested from the recovered code. Existing schema-1 project records are retained.

The new artwork is the user's `StarMade-Logic-SVG-2026-09-23.zip`. Production uses
only the smooth shapes: **26 unchanged source variants, 16 master geometries**.
The 33-record visual binding catalogue was extracted from the supplied installation
config; this count is not the number of supported simulation behaviors.

## Executed checks

| Campaign | Result | Evidence |
|---|---|---|
| JavaScript syntax and reference SHA formatting | PASS | `evidence/syntax.txt` |
| Node regression suite | **127 passed, 0 failed, 0 skipped** | `evidence/validation.txt` |
| Core/visual/server V8 coverage under `src/**/*.js` | **100% lines, 99.03% branches, 100% functions** | `evidence/coverage.txt` |
| Public core and exported view JSDoc typecheck | PASS | `evidence/typecheck-core.txt` |
| Smooth asset integrity/reproducibility tests | **7 passed** | `evidence/icon-assets-tests.txt` |
| Existing positive Display/delay scenario | **9/9 assertions; invariant passed** | `evidence/demo-scenario.json`, `.txt` |
| Actual offline workbench in Chromium | **PASS, 12 recorded checks, no page JavaScript errors** | `evidence/browser-offline.json` |
| HTTP/CDN requests in the offline browser campaign | **0** | `evidence/browser-offline.json` |
| Browser screenshots | **5 actual captures** | `evidence/screenshots/` |

Environment: Node.js 22.16.0, TypeScript 5.8.3, Python, Linux, Chromium
144.0.7559.96. Coverage excludes browser DOM interaction code, build tooling and
external SDK/game code. Browser checks are separate from that coverage figure.
No coverage exclusion directive was introduced to inflate results.

## Browser evidence, precisely scoped

The actual generated `offline/StarMade-Logic.html` was loaded into an empty
Chromium document with Playwright `set_content`. It is the bundled production
workbench and an actual dedicated classic Web Worker, not a static mockup or a
replacement simulator. The ordinary HTTP edition uses an ES-module worker.

No managed browser policy was changed. No network navigation was needed for this
offline document. Ordinary HTTP navigation remains a separate blocked campaign,
so this evidence must not be described as an HTTP deployment qualification.

The executed browser checks cover correct block identity/state colors, missing
Display glyph diagnostics, a real worker Display write and delayed signal,
initial-state SVG export, project download content and reimport, rename/undo,
layer selection, causal timeline, the sixteen-symbol gallery, add/undo with
simulation invalidation, diagram-only dragging and compact-width layout.

Download Blobs were inspected and their project content reimported. The harness
does not claim that browser-managed OS file downloads completed on disk. All
screenshots are captured after actual UI interactions, not produced by image
editing or image generation.

## Issues corrected during qualification

1. Undoing creation of the selected block exposed a stale selection/DOM refresh
   error. Selection now normalizes before refresh, and removed DOM entries are
   ignored. This exact interaction passes in the browser campaign.
2. A bounded simulation snapshot contains fewer trace records than the simulator
   retains. `traceOmittedFromSnapshot` now records that difference independently
   of `droppedTrace`. A chronological `dispatchIndex` detects internal retained
   history gaps. The timeline leaves unavailable values unknown instead of
   reconstructing them from initial states or merging same-time transitions.
3. Earlier icon-only packages reversed the ON/OFF interpretation of this source
   profile. The binding now follows the verified renderer rule and each block's
   `hasActivationTexture` flag. Fixed-color small controls do not change textures.

## Blocked or not qualified

| Campaign / capability | Status | Detail |
|---|---|---|
| Real SDK integration suite | **BLOCKED: 3 dependency failures** | Decoder/StarMade-3D builds are absent; no mocks replace this campaign |
| HTTP Chromium navigation | **BLOCKED** | Managed browser policy returns `ERR_BLOCKED_BY_ADMINISTRATOR` |
| Native game SMTPL acceptance | NOT RUN | No matching runnable-game campaign executed |
| Native 3D and logic connection rendering | NOT IMPLEMENTED | The tab is unavailable, not replaced by abstract cubes |
| Native-game trace parity | NOT RUN | The source-derived ideal-event model retains `nativeGameQualified: false` |
| Full Display glyph catalogue | PARTIAL | Native Display texture 377 is absent from the supplied SVG set |
| Modded/other BlockConfig binding | NOT QUALIFIED | Bundled mappings are installation-specific |
| Performance certification / full browser coverage | NOT QUALIFIED | View budgets are safeguards, not a hardware benchmark or 100%-UI-coverage result |

See `evidence/integration-attempt.txt`, `evidence/browser-attempt.json` and
`evidence/browser-http-attempt.txt` for the actual blocked runs. They are not PASS.

## Reproduce

```sh
npm test
npm run typecheck:core
npm run test:coverage
npm run demo:simulation
python -m unittest discover -s test -p assets_test.py -v
npm run build:offline
npm run test:browser:offline
```

Rebuilding requires the pinned TypeScript development dependency; browser testing
requires Playwright plus an installed Chromium. SDK and native-game qualification
must be run separately before promoting compatibility claims.
