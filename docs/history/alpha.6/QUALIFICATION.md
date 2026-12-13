# Qualification — 0.1.0-alpha.6

Date: **2026-09-23**. Incremental application delivery from alpha.5.
This report is not a complete V1 certificate or native-game parity certificate.

## Delivered changes

Actual native 3D face/work-plane placement, native-mesh hover preview, erase,
controller/target connect-disconnect, shared multi-selection, atomic group physical
translation and schematic dragging, internal-link subcircuit duplication, explicit
volume resizing and printable authoring construction dossiers. The Symbols tab
stays removed; the digital Signals waveforms and real Decoder remain operational.

Native rendering reuses unaffected geometries, link meshes and Display panels.
Recoverable model errors can be undone without reloading the selected installation.
No game files, native texture/shader assets or font files are distributed.

## Executed environment

Linux; Node.js 22.16.0; TypeScript 5.8.3; Chromium 144.0.7559.96;
Playwright 1.57.0; PyMuPDF 1.26.7; Pillow 12.3.0.
Native rendering ran in headed Chromium through Xvfb with SwiftShader. Other DOM
and print checks used headless Chromium. Both run the actual packaged HTML with
`set_content` in an empty document, not through a substituted UI or mocked engine.

The managed environment blocks Chromium HTTP navigation. Its policy was not
changed. Actual loopback HTTP/socket/resource tests run separately. No evidence
here is presented as a successful HTTP browser-navigation campaign.

## Executed results

| Campaign | Result | Evidence |
|---|---|---|
| Source/reference checks and application regression tests | **166 passed; 0 failed; 0 skipped** | `evidence/alpha6/validation.txt` |
| Actual native SDK integration and runtime bundle integrity | **4 passed; 0 failed** | `evidence/alpha6/integration.txt` |
| Smooth user SVG integrity/reproducibility | **7 passed** | `evidence/alpha6/assets.txt` |
| Public browser-safe core ES2023/JSDoc type check | PASS | `evidence/alpha6/typecheck.txt` |
| Baseline portable 2D/worker interactions | **12 checks passed** | `evidence/alpha6/browser-offline.json` |
| Actual GPU/native folder/Decoder campaign | **14 checks passed** | `evidence/alpha6/browser-native.json` |
| Native construction/subcircuit/browser regression | **18 checks passed** | `evidence/alpha6/browser-construction.json` |
| Actual dossier export, hash and PDF campaign | **5 checks passed** | `evidence/alpha6/browser-dossier.json` |
| Actual local-installation resources via loopback HTTP | **19 resources checked** | `evidence/alpha6/native-installation.txt` |
| Display/delay CLI scenario | **9/9 assertions and invariant passed** | `evidence/alpha6/scenario.txt` |

The application checks (166) and actual SDK integration checks (4) also passed
after extracting the produced source archive into a clean directory with no
`node_modules`. See `evidence/alpha6/reextracted-validation.txt` and
`evidence/alpha6/reextracted-integration.txt`.

The 49 browser checks are four distinct campaigns, not 49 unit tests. They include
real worker execution, GPU shaders, local file selection, binary codec use and
browser printing. They do not constitute complete DOM/GPU branch coverage.

## Construction behaviors exercised

The native-browser campaign duplicates all nine demo blocks at Z+5, including the
adjacent Display source, initial metadata and internal links. Both circuits render
as 18 native block meshes, 12 visible connection tubes and four Display panels.
It then modifies recorded wiring using actual raycasts, places an AND block on an
existing native face, undoes/redoes and erases it, moves selected blocks, changes
the construction volume, and exports/reimports the resulting 19-block SMTPL.

Separate interactions verify Ctrl multi-selection in 2D and 3D, group schematic
movement without physical edits, rejected malformed/unsupported brush orientation,
no authored write during hover, the first block placed on an empty project's work
plane, and recovery after undoing an unresolved native type. No JavaScript, console,
shader or HTTP/CDN request errors were observed in this campaign.

Unit checks validate simultaneous moves through vacated selected cells, collision
rollback, orphan/external reservations, both native edge ends, all current metadata
sections, absent-versus-empty text, allocator collisions, group deletion and exact
single-command undo/redo. Duplicate boundary links are reported and not reconnected
to the original circuit. This is not a native block-pair legality certificate.

Incremental native rendering is checked through actual object-build diagnostics:
state changes retain the Display panel objects and link geometry; only affected
block geometries are rebuilt. This is a verified allocation policy, not a claim of
measured 60 FPS or large-assembly scalability.

## Construction dossier evidence

`evidence/alpha6/example-construction.html` is produced by the real application
**after** running its Display/delay simulation. It still contains the exact saved
`Status:` initial text rather than transient `Status: READY`. Its SHA-256 matches
Python hashlib on the exact UTF-8 authoring JSON produced by the application.

The bounded SHA-256 implementation is also checked against known answers and Node
crypto across padding boundaries, subarray offsets, Unicode and the 4 MiB maximum.
It works in the tested browser document where SubtleCrypto is unavailable. No weak
replacement hash or invented authoring identity is used.

The actual exported HTML is printed by Chromium into an **eight-page A4 landscape
PDF**, with complete materials, diagrams/layers, placement, directed connections,
exact Display texts, metadata and an unexecuted commissioning checklist. Independent
PyMuPDF reads verify text/page count; all eight rendered pages were visually reviewed
for clipping and layout. Tests verify no duplicated SVG IDs, no overflowing table
cells, no scripts, no raster icon dependencies and no external HTTP requests.

The sample is small. A 1000-block, 5000-link or 64-layer dossier has not been
independently reconstructed or visually qualified. These are refusal budgets,
not a guarantee that any extreme diagram remains comfortably readable.

## Coverage scope

The V8 run over loaded production modules under `src/**/*.js` reports:
**100.00% lines, 97.75% branches, 99.69% functions**.

This excludes browser modules under `web/`, CLI/build/test tooling and third-party
SDK/native Java internals. CircuitEdits: 100% lines, 97.94% branches; printable
ConstructionDossier: 100% lines, 86.27% branches. There are unexercised branches;
no coverage-ignore directives or scope exclusions were introduced to hide them.
The independently exercised browser paths are separate from these percentages.

## Remaining work / explicitly not qualified

- No matching StarMade executable was run. Native acceptance of the exported
  template and independent server traces still require an in-game campaign.
- Simulation remains the source-derived ideal-event subset. Full sensors, buttons,
  general Java regex, arithmetic/custom-variable operations, physical block-data
  replacement and cross-entity wireless scheduling are not complete.
- Native render profile remains the supplied Default/128 resource pack and encoded
  styles 0–6. Detailed LOD/custom packs and full lighting/shadow/driver parity are
  not added by this authoring increment.
- Whole-circuit discrete native rotation, mirroring, optimized packing, named
  reusable module instances and a module library are not implemented here.
- Structural link editing does not certify current native controller/target legality.
  Historical/unknown records remain preserved instead of being silently cleaned.
- Autosave/recovery and wider desktop/scale/performance campaigns remain separate
  release gates. A created download is not treated as confirmed OS disk persistence.
- No remote repository was modified during this increment.

## Reproduce

The portable HTML and optional local-server edition require no SDK rebuild.
Development checks:

```sh
npm run validate
npm run test:integration
npm run test:assets
npm run typecheck:core
npm run test:coverage
npm run demo:simulation
python tools/browser-offline.py
python tools/browser-dossier.py
```

With STARMADE_DIR pointing at the matching local installation:

```sh
npm run test:native:installation
xvfb-run -a python tools/browser-native.py
xvfb-run -a python tools/browser-construction.py
```

On a desktop with a display, run those Python GPU scripts directly. The dossier
campaign additionally requires PyMuPDF. Missing dependencies/resources cause a
failure, never a silently skipped PASS. Historic alpha.5 qualification is retained
under `docs/history/alpha.5/`; its results are not substituted for this release.
