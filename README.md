# StarMade-Logic

The development build uses Node.js 24, StarMade-Decoder 2.5.2 and StarMade-3D 1.4.2.
The download and npx commands below refer to the published 1.0.0 release.

A local circuit workbench for StarMade: automatic game symbols, a 2D schematic,
physical layer plans, digital signal waveforms, simulation and native 3D construction.
This release uses the game's inventory pictures in its component palette.

[![Validate Logic](https://github.com/blackcancer/StarMade-Logic/actions/workflows/validate.yml/badge.svg)](https://github.com/blackcancer/StarMade-Logic/actions/workflows/validate.yml)
[![npm](https://img.shields.io/npm/v/starmade-logic)](https://www.npmjs.com/package/starmade-logic)

## Install

Download the [portable HTML](https://github.com/blackcancer/StarMade-Logic/releases/latest) and open it in a desktop browser, or use Node.js 24 or later.

```sh
npx --yes starmade-logic@1.0.0
# Optional local game resources for 3D
npx --yes starmade-logic@1.0.0 --game "/path/to/StarMade"
```

Open http://127.0.0.1:3848/ after launch. Set PORT to use another local port.
For the JavaScript API, install with `npm install starmade-logic`. GitHub Packages
users can install `@blackcancer/starmade-logic` with the scope configured for
https://npm.pkg.github.com.

```js
import { defaultRailClock, analyzeCircuit } from 'starmade-logic';
const project = defaultRailClock();
console.log(project.blockCount, analyzeCircuit(project).diagnostics);
```

## Keyboard navigation

F6 and Shift+F6 cycle through menus, components, view tabs, the drawing or 3D view, inspector and playback. Hidden panels are skipped. F10 focuses File, or 3D options in expanded mode. Assigned shortcuts override these defaults.

Use Left and Right on a menu or tab strip. Use Up, Down, Home and End on the diagram to focus a rendered block or track, then Enter to select it. Tab reaches a symbol’s contacts. Shift+F10 opens the context menu and Escape returns to the originating control when it is still present. Use Ctrl+F to find blocks outside a virtualized viewport.

With focus in the diagram or Placed list, press C on the controller, focus the target and press Enter. Shift+C removes that directed connection. Escape cancels. In Schematic a temporary dashed line follows the keyboard target when both ports are visible. Its path is a preview. The router computes the final path when you confirm.

Ctrl+arrows move the **selection** from the drawing, native canvas or Placed list. Schematic uses the grid step (one unit when off). Layers and Native 3D use one cell in X/Z. Shift+PageUp and Shift+PageDown change Y in Native 3D. A locked symbol or occupied destination rejects the move. Ctrl+Z undoes a completed edit.

On the 3D canvas with a brush active, use arrows to position a preview relative to the selected block or the origin of the working layer. PageUp and PageDown adjust Y. R rotates the brush. Enter places a valid preview. If there is no preview yet, Enter starts one. Repeated Enter keydown events never place additional blocks.

Press M to open the mini-map. Drag an empty spot inside the viewport rectangle to pan without jumping, click outside to recenter, or click a block to focus it. Bookmarks and Alt+Left/Right retain the cable display mode and selection for the current editing session.

Focus the schematic and press F4 to edit a visible cable. Starting from a block prefers its first outgoing cable. F4 again cycles cables. Left and Right select a segment, Up and Down change its offset, Shift uses the grid step (10 when off). Enter locks the preview and Escape cancels. A blocked route is flagged. Undo with Ctrl+Z.

## Start immediately: portable HTML

Open **`offline/StarMade-Logic.html`** in a current desktop browser. No Node.js,
npm installation, account, CDN or external service is required for this edition.
The actual Decoder runtime and simulation worker are included.

1. Use the provided example or open a `.smlogic.json` project / `.smtpl` template.
2. Open **Native 3D**, then **Choose game folder**, and select your StarMade root
   folder (the folder containing `data`). Accept the browser's folder-read prompt.
3. Click a block picture in **Components**, then click an exposed face in the 3D
   scene to place it. Right-click opens contextual actions; **Delete** removes the
   selection. Hold and drag a block to move it; hold Shift for vertical movement.
   Right-drag orbits, middle-drag pans, and the wheel zooms. Use
   **Expand 3D** for a larger viewport with optional palette and inspector drawers.

Only resources required by the renderer are read. Files are never uploaded or
modified. Game fonts, textures and shaders are not embedded or redistributed.
Folder selection must be repeated when reopening the portable page. WebGL2 is
required for Native 3D; the other views do not depend on a GPU.

## Measure a signal

Select a lane in **Signals**. Once the simulator proves a timed cycle, a regular switching signal displays its period, duty cycle and nominal frequency. The calculation uses a 37 ms model tick. It excludes the startup phase and does not add events. Rail contacts have no measured time.

Set **A** and **B** at the playback cursor to measure a specific interval. Include two rising edges to measure a full pulse period within that interval. Clear the markers to return to automatic measurement.

## Work on a variant

Open **File → Save as**, enter a name and choose **Create variant**. Logic keeps a baseline in **Project home → Library** and opens the new circuit in a separate tab with an empty undo history. Later edits use their own recovery copy. Create a named snapshot in Project home to keep a particular revision.

The library belongs to this browser and site. Use **Save** for a file you can keep or transfer. Moving the portable HTML file or clearing browser data can make local copies unavailable.

## Share and reopen a drawing

Use **File → Drawing sheets · PDF**. **Download vector PDF** keeps paths sharp and embeds font subsets. **Download PDF · 300 dpi** exports raster pages. Both attach the editable project even when no QR fits. Close the dialog to cancel conversion.
Choose A4 through A1. Construction sheets & layout adds per-layer plans, an isometric view and a symbol key. Download the current page with Sheet SVG.
Above 300 links or 5,000 blocks, the index points to individual wiring sheets and a Network overview. Zoom into the vector PDF to trace the entire circuit, including folded modules and annotations. On paper use the wiring rows for individual references. Turn off Network overview in Construction sheets & layout for a lighter document.
Use Revisions & test reports to record changes in the project or include the latest completed simulation and scenario results.
When the project fits one QR, every sheet includes a clickable code. Anyone
with the sheet or URL can recover the project, including Display text.
For larger projects keep the downloaded PDF with its attachment.

**File → Open Logic PDF** reads the download or a Chromium vector print with
the original clickable QR. **File → Scan project QR** accepts an image and
requests the rear camera on mobile. Frame the whole code and its white margin.
A QR opens the hosted app. Image and PDF imports also work offline.

To regenerate the vector worker dependencies on Debian, install fonts-dejavu-core and fonts-droid-fallback, run npm ci with development dependencies, then npm run build:pdf and npm run build:offline. The generated assets/pdf-codecs.js contains the library and font licenses. The web edition loads this asset on vector export. The portable HTML embeds it.

See [workspace features](docs/QOL.md) for navigation, shortcuts and limitations.

## Automatic signal preview

The signal is calculated as you design the circuit, without pressing Play. Each
forecast ends at a stable state, a proven complete-state cycle, or the explicit
analysis budget. Play/Pause and Previous/Next only move a cursor through recorded
states; the waveform remains visible and does not grow when playback loops.

The Input control accepts activation-module and door/forcefield toggles, and a
momentary button press. Computed gate outputs and unsupported environmental or
rail inputs cannot be forced from this control. Runtime inputs recalculate the
whole forecast, including the past, from the authored initial circuit and the current input overrides;
they do not change the saved project. An electrical edit discards these overrides.
Reset clears them. Initial values of imported gates are preserved.

## Optional local-server edition

Requires Node.js >=24.0.0. The shipped runtimes are ready: **do not install/build
SDKs to launch this version**.

```sh
npm start -- --game "/path/to/StarMade"
```

On Windows, double-click `start.bat` and enter the game path, or run:

```powershell
.\start.bat "C:\Games\StarMade"
```

Open `http://127.0.0.1:3848/`. `STARMADE_DIR` can supply the game path instead.
`npm start` without a game path still starts the 2D/SMTPL workbench; the Native 3D
tab lets you select a folder in the browser. The server binds to loopback, exposes
an asset allowlist and never writes to the selected game installation.

## Direct construction and native inventory palette

**Components** contains game block types, not editable symbol definitions. Its
pictures use the installed BlockConfig `icon` index and the matching
`build-icons-NN-16x16-gui-.png` sheet. The Display Module uses its real inventory
picture too. **Placed** lists existing circuit instances and uses the same native
pictures. Smooth SVG symbols remain in the 2D schematic and its SVG/print exports.

A component click only selects a placement brush: no dialog, tool dropdown or
project write occurs. Click in the scene to commit one block; the brush remains
selected for further placements. The preview uses actual StarMade-3D geometry and
materials. Pick an exposed axis-aligned face or the Y construction plane. The
first block can be placed on the plane in an empty project.

| Input | Action |
|---|---|
| Left click with a component selected | Place the previewed block |
| Left click without a component brush | Select the pointed block; click empty space to clear |
| Right click | Open block or scene actions without editing the project |
| Left drag on a block | Move the selection in X/Z. Shift moves it vertically |
| Right drag | Orbit |
| Middle click | Pick the pointed block's type and orientation into the brush |
| Middle drag / wheel | Pan / zoom, without modifying the circuit |
| R / Shift+R | Cycle the brush's supported orientation indices |
| Delete / Backspace | Delete the current selection, after confirmation for multiple blocks |
| Esc | Close the context menu or stop the current brush/connection action |
| P / I / Alt+Enter | Open Components / Inspector / expanded 3D layout |
| C / Shift+C | Start a connection / disconnection from the selected block |
| Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y | Undo / redo authoring changes |

Choosing a component arms its placement brush; **Esc** returns to selection. There
is no separate Select, Build or Erase button. The context menu can inspect, copy,
delete, sample and start directed connections from a block. Keyboard shortcuts
ignore text fields and open dialogs. Camera motion, a canceled gesture, focus loss
and wheel navigation never commit an edit.
Commands are resolved on pointer release; moving beyond the drag threshold cancels
the click even when the cursor returns to its starting position.

Search by block name, ID or type and use **Logic / Outputs / All** to filter the
installed catalogue. Unsupported detailed native models remain visible but disabled
with an explanation. **Placement settings** holds the less-frequent orientation and
Y-plane numeric inputs; ordinary placement/deletion never requires opening it.
When no game directory is selected, numeric placeholders are explicit. No native
inventory sheet or texture is included in this release.

Use **Ctrl / Shift + click** to select several blocks in the list, 2D or 3D.
**Circuit** includes recorded-link neighbors and resolved Display source adjacency.
The **Move / duplicate selection** controls provide one-cell X/Y/Z moves and a copy
offset dialog. Group dragging in the schematic moves only its presentation.
Duplication preserves initial texts, inventory/production metadata and internal
links with fresh IDs. Boundary links are counted and **not copied** to avoid
silently connecting a new circuit to the old one. Every operation is undoable.
Use **Inspector → Batch** to preview edits to common properties.
**Project settings** renames the project. Its construction volume grows as
needed. Use **Move, rotate, mirror…** for a transform preview. In Layer plan
the active layer sets Y.

## Printable build dossier

Choose **Build dossier** to export a self-contained HTML with a SHA-256 authoring
revision, materials, schematic, occupied Y layers, exact placement/connections,
Display source dependencies, initial text literals, metadata and commissioning
checklist. Open it in a browser and use **Print → Save as PDF**. No PDF installation
or remote service is needed. The sample eight-page PDF in `evidence/alpha6/` was
printed from the actual application output.

The dossier uses initial data, not the current simulation. Its checklist remains
**NOT RUN** until real commissioning is performed. Limits are 1000 blocks, 5000
links, 64 layers and 4 MiB of project content; exceeding them refuses the complete
export rather than silently truncating a build plan.

## Retained behavior

**No Symbols tab.** The supplied smooth vector drawings remain internal assets,
automatically selected from native block identity. Renaming a block never changes
its symbol. Unmapped symbols retain an explicit numeric reference rather than an
unrelated icon. No block/icon design editor is offered.

**Signals is a waveform view again.** Green high/low plateaus and vertical edges
replace the ON/OFF cell matrix. Each column is a dispatched event, with its event
identity and ideal timestamp. Equal-time events remain visible. Horizontal spacing
is event order, not elapsed duration. Missing retained history stays unknown.

**Native 3D is connected.** Real StarMade-3D encoded geometry and native shader
sources render block faces and orientations; real atlas/normal maps come from the
installation. Display panels use the SDK face frames, native font/background and
scanline pass. Straight octagonal logic connections follow ConnectionDrawer's
radius, filtering and material conventions. No abstract cube renderer is used as
a fallback. Native picking, 2D selection, camera controls and live states work on
the same immutable authoring document.

**Actual SMTPL I/O is packaged.** Both editions use StarMade-Decoder 2.5.2. Export
uses authoring initial states, never transient simulation values. A file import
starts a new simulation epoch even when its circuit is identical to the previous
one. Existing metadata, inverse connection groups and 64-bit position keys are
retained by the adapter.

## Quick simulation demonstration

Open **Placed**, select **Write trigger**, open **Runtime**, choose **Reset simulation**, **Queue
ON**, then **Run**. The destination Display becomes `Status: READY`; its saved
initial text is still `Status:`. The delay completes at tick 14 in this ideal
integer-event model. The two Display blocks are not digital waveform lanes.

Open **Signals** to inspect the seven signal traces. Open **Native 3D** and focus
**Status Display** to see the resulting text on the real display surface. Export
SMTPL or a fabrication diagram to obtain the initial construction state.

## Rendering profile and honest limits

The qualified resource profile is the supplied game installation's **Default,
128-pixel tile** pack. Native 3D currently supports the SDK encoded block styles
0–6, but rejects detailed LOD model requirements and unprovided/custom texture
layers explicitly. It has a 10,000-block safeguard; that is not a measured
performance promise. No automatic pack mixing or placeholder substitution occurs.

The main native cube material uses the real shader corpus with sector-like sun
parameters, but full native lighting/shadow/physics parity has not been certified.
The Display text is rendered by the SDK, not HTML injected from game text.
The simulator remains the documented bounded, source-derived ideal-event subset;
this release is **not** a complete StarMade simulation or a V1 certificate.

## Validation and rebuilding

Use Node 24.0.0 or newer and install the pinned test dependencies with `npm ci`.
Run `npm run test:fixtures` to fetch the three community templates directly from
StarMade Dock and verify their SHA-256 digests before running the suite. They
are excluded from the repository and release packages.
`npm run validate` runs syntax checks, core type checking and the complete blocking
coverage campaign. `npm run test:coverage` runs that campaign alone.

The gate requires **100% lines and branches in every maintained application file**:
`src/`, browser controllers/workers/native source in `web/`, and the runtime
entry points/adapters in `scripts/`. The inventory is discovered independently of
test imports, so a never-loaded source fails at 0%. Exact covered/total counts
are checked, not rounded percentages. Coverage suppression comments are rejected.
Generated native/decoder bundles are measured through their maintained inputs;
third-party SDK implementations and generated asset data are not application code.
See `test/support/coverage-scope.mjs` for the explicit distribution mapping.

Reports are written to `evidence/full-coverage/index.html`,
`coverage-summary.json`, `coverage-final.json`, `gate.json` and `run.json`.
The last file passes only when assertions **and** the per-file gate pass.
Raw V8 ranges are merged before conversion to avoid merging incompatible branch
indices from different processes. The gate itself has negative regression tests.

The DOM suite executes the actual editor handlers with controlled worker/network
boundaries. Native unit tests retain SDK geometry, scene math and Display panels;
GPU/texture I/O and shader compilation are isolated to exercise failures safely.
They complement the real Chromium recipes below and do not certify native-game
pixel or physics parity.

```sh
npm run validate
npm run test:integration
npm run test:coverage
npm run typecheck:core
npm run test:assets
npm run demo:simulation
```

`tools/browser-offline.py` exercises 2D and the real simulation worker in Chromium.
`tools/browser-native.py` additionally reads `STARMADE_DIR`, runs the actual GPU
renderer and tests binary SMTPL import/export. Linux headless CI can run the latter
under `xvfb-run -a`; the campaign uses headed Chromium with SwiftShader. Python,
Playwright, Chromium and a display are test dependencies, not application runtime
requirements. No browser policy is changed by either campaign.

Additional construction and ergonomics campaigns:

```sh
npm run test:construction
# Set STARMADE_DIR to your matching installation before the GPU campaign:
xvfb-run -a python tools/browser-construction.py
xvfb-run -a python tools/browser-ergonomics.py
python tools/browser-dossier.py
# Direct 3D editor preview: Node Playwright + headed Chromium + installed game.
STARMADE_DIR=/path/to/StarMade xvfb-run -a npm run test:browser:editor
```

For this optional browser campaign, install Playwright for Node or set
`PLAYWRIGHT_PACKAGE` to an existing local package path; `CHROMIUM_PATH` can name
an existing Chromium binary.

The dossier test also uses PyMuPDF to independently read/render the resulting PDF.
It is a development test dependency, not a requirement to use the editor.

To rebuild the shipped JS bundles, install the dev dependencies and run:

```sh
npm run build:native
npm run build:offline
```

The SVG drawings are preserved under `source/` and `assets/icons/logic/`. Native
SDK sources/licenses are under `vendor/sdk/`. See `vendor/THIRD_PARTY_NOTICES.md`,
`references.lock.json` and `docs/QUALIFICATION.md` for provenance and exact scope.

## License

[MIT](LICENSE) © 2026 InitSysRev. See [third-party notices](vendor/THIRD_PARTY_NOTICES.md)
for bundled libraries and attribution. Supply your own StarMade installation for native assets.
