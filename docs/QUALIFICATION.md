# Qualification — 0.1.0-alpha.13

The current release report is `evidence/release-alpha13/qualification.json`.
The blocking `npm run validate` gate requires **100% lines and branches per owned
application file**, with no application-source exclusions. Native SDK and SMTPL
round-trip checks run separately through `npm run test:integration`.

Chromium acceptance covers contextual panels, File save, Mnemos menu colours,
reference rename, Layer child highlighting, native build lighting and drag
movement/cancellation, and complete signal recalculation including the past.
The portable HTML is checked without HTTP requests. Public Apache navigation is
verified separately after publication. These checks do not certify full game
physics or an independently measured remote-client performance profile.

Historical qualification follows; its preview limitations describe alpha.7.

---

# Qualification — 0.1.0-alpha.7

Date: **2026-09-24**. Incremental delivery from alpha.6. This report records
executed application checks, not complete native-game parity or V1 acceptance.

## Delivered scope

The Native 3D workflow now starts with a searchable **Components** palette using
actual StarMade inventory pictures. The image identity comes from BlockConfig's
`icon` index, independent of face textures and schematic SVGs. Clicking a picture
arms a brush; clicking a native face or the work plane places one block. No tool
or block-type dropdown is involved. The brush remains active after placement.

Right-click in Build, Select or Erase removes only the pointed block. Right drag
orbits; middle-click samples a block's type/orientation; middle drag pans. R and
Shift+R cycle the native brush orientation. Esc cancels pending actions, and Ctrl+Z
undoes authoring changes. Wiring tools keep controller/target picking; right-click
cancels their pending source instead of deleting a block.

Placed component instances and the native inspector reuse the inventory pictures.
The schematic, layer plans and manufacturing exports keep their smooth vector
symbols. The Signals waveform presentation is preserved. There is no Symbols tab
or game block/icon definition editor.

## Executed environment

Linux, Node.js 22.16.0, TypeScript 5.8.3, Chromium 144.0.7559.96, Playwright,
Xvfb/SwiftShader for the GPU campaigns. The actual packaged HTML was loaded using
`set_content` in an empty browser document, and the actual game directory was
provided through the application's real directory input. No renderer or codec was
mocked by the browser campaigns. No browser policy was changed.

Managed HTTP browser navigation remains blocked in this environment. Portable
DOM/GPU execution and independent real loopback HTTP tests are separate evidence;
neither is represented as a successful browser HTTP-navigation campaign.

## Results

| Check | Executed result | Evidence |
|---|---|---|
| Source parsing, reference-lock validation, application regression | **185 passed, 0 failed, 0 skipped** | `evidence/alpha7/validation.txt` |
| Actual native Decoder / renderer SDK integration and bundle integrity | **4 passed** | `evidence/alpha7/integration.txt` |
| User-provided smooth SVG integrity and repeatable preparation | **7 passed** | `evidence/alpha7/assets.txt` |
| Public core ES2023/JSDoc type check | PASS | `evidence/alpha7/typecheck.txt` |
| Portable 2D / worker browser campaign | **12 checks passed** | `evidence/alpha7/browser-offline.json` |
| Native GPU / actual folder / SMTPL browser campaign | **14 checks passed** | `evidence/alpha7/browser-native.json` |
| Native construction / duplication regression | **18 checks passed** | `evidence/alpha7/browser-construction.json` |
| New palette / direct mouse interaction campaign | **18 checks passed** | `evidence/alpha7/browser-ergonomics.json` |
| Actual build dossier / hash / browser printing | **5 checks passed** | `evidence/alpha7/browser-dossier.json` |
| Native resources through actual loopback HTTP | **25 resource routes checked** | `evidence/alpha7/native-installation.txt` |
| Display/delay CLI scenario | PASS | `evidence/alpha7/scenario.txt` |

The **67 browser checks** belong to five distinct campaigns; they are not unit
branch coverage. They observed no JavaScript errors or external HTTP/CDN requests.
The GPU campaigns additionally observed no shader/console errors. Nineteen new
application tests were added relative to alpha.6's 166-test baseline.

## Interaction checks

The new browser campaign checks six actual native inventory sheets, 1516 installed
block definitions and exact icon mappings for Activation, AND and Display. It
verifies a component click changes neither saved project content nor block count,
then checks repeated face placement, native rotation, the stationary ghost refresh,
and first-block placement in an empty volume. Real Decoder export/import preserves
the resulting block.

Deletion is checked while another block is selected: only the raycast target is
removed and the original authoring content is restored by Ctrl+Z. Left/right
out-and-back drags never become clicks. Middle click and drag are differentiated.
Esc and wheel navigation while a pointer gesture is pending do not trigger a late
removal. Keyboard shortcuts in text fields do not change tools. Right-click during
connection entry does not delete either endpoint. Renaming a placed instance does
not change its inventory icon.

Native previews are read-only. They are refreshed after brush rotation, camera
damping and render/model updates without requiring another cursor movement. The
first selected inspector's picture refreshes after the native catalogue arrives.
Pending pointer actions are invalidated when the immutable document changes.

The existing construction regression also passed with the new UI: subcircuit copy,
metadata preservation, group moves, native connect/disconnect, reject unsupported
orientation, undo/redo, model-error recovery, empty-plane placement, live Display
updates, waveform rendering and construction dossier export.

## Asset provenance and security

`SingleInventorySlotIcon.draw()` supplies the `icon / 256`, `icon % 256` convention.
`InventorySlotOverlayElement` names the build-icons inventory sprite sheets. Both
source paths and inspected blobs are recorded in `references.lock.json` against
StarMade-Open `e5a3b49d86943c4d618cea6512e28fa0b95901df`.

The private test installation contains six 16-by-16 inventory sheets. They are
read at runtime only from the user's selected directory. Optional missing pictures
retain a numeric placeholder instead of an unrelated SVG. Sheet dimensions, cell
bounds, cumulative bytes and host routes are checked. Host tests verify optional
absence, explicit allowlisting, immutable manifest snapshots and unrelated-file
rejection. No project label selects a native picture.

No game texture, inventory bitmap, shader, model or font file is bundled. The
standalone HTML includes program code, actual SDK runtimes and the user's approved
2D SVG pack. No remote repository was modified in this increment.

## Coverage

Measured V8 coverage of loaded production files under `src/**/*.js` is
**100.00% lines, 97.90% branches, 99.70% functions**. See
`evidence/alpha7/coverage.txt`. This excludes browser modules under `web/`, build
and test tooling, vendor SDKs and native Java/game code. No coverage-ignore rule
was added for this delivery. It is not a 100%-branch certificate.

## Screenshots and print review

`evidence/alpha7/screenshots/01-native-palette-placement.png` shows the real native
scene with inventory pictures and a native placement preview. `02-direct-build-runtime.png`
shows the same editor after the Display/delay simulation. `03-waveforms-preserved.png`
shows the actual retained digital waveforms. These are browser captures, not
generated or retouched mockups.

The unchanged construction dossier path was re-exercised and printed into eight
A4 landscape pages. The rendered page overview was visually reviewed for layout;
PDF text, page count, initial values and export hash were independently checked.
It is a small demonstration dossier, not a large-circuit or in-game commissioning
certificate.

## Limits retained

Native rendering still targets the installed Default/128 resources and encoded
styles 0–6. Detailed LOD models and unprovided/custom texture layers remain outside
this profile and are explicitly disabled/rejected. The icon catalogue does not
extend simulation support: visible blocks may have unimplemented native behavior.

No matching game executable was run. Full sensors, general Java regex,
wireless cross-entity scheduling, native physical
replacement and full lighting/shadow parity remain separate work. This increment
includes source-derived arithmetic and Display variables, but it is not a complete V1 release.

Hardware performance, touch/pen editing, mobile construction and non-Chromium
browsers are not qualified. Large scene budgets remain safeguards, not measured
performance promises. Folder selection must be repeated when reopening the
portable page; it does not persist native game resources.

## Reproduce

```sh
npm run validate
npm run test:integration
npm run test:coverage
npm run typecheck:core
npm run test:assets
npm run demo:simulation
python tools/browser-offline.py
python tools/browser-dossier.py
```

With `STARMADE_DIR` pointing to the matching installation:

```sh
npm run test:native:installation
xvfb-run -a python tools/browser-native.py
xvfb-run -a python tools/browser-construction.py
xvfb-run -a python tools/browser-ergonomics.py
```

On a desktop with a display, run those Python GPU scripts directly. Missing test
dependencies or required assets cause failures, not silently skipped passes.
Historical alpha.6 qualification remains in `docs/history/alpha.6/`.
