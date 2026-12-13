# StarMade-Logic — 0.1.0-alpha.5

A local circuit workbench for StarMade: automatic game symbols, a 2D schematic,
physical layer plans, digital signal waveforms, simulation and a native 3D view.

## Start immediately: portable HTML

Open **`offline/StarMade-Logic.html`** in a current desktop browser. No Node.js,
npm installation, account, CDN or external service is required for this edition.
The actual Decoder runtime and simulation worker are included.

1. Use the provided example or open a `.smlogic.json` project / `.smtpl` template.
2. Open **Native 3D**, then **Choose game folder**, and select your StarMade root
   folder (the folder containing `data`). Accept the browser's folder-read prompt.
3. Wait for the native blocks, links and Display panels to load. Drag to orbit,
   wheel to zoom, click a block to select it, or use **Focus selection**.

Only resources required by the renderer are read. Files are never uploaded or
modified. Game fonts, textures and shaders are not embedded or redistributed.
Folder selection must be repeated when reopening the portable page. WebGL2 is
required for Native 3D; the other views do not depend on a GPU.

## Optional local-server edition

Requires Node.js >=22.16.0. The shipped runtimes are ready: **do not install/build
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

## Corrections in this delivery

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

**Actual SMTPL I/O is packaged.** Both editions use StarMade-Decoder 2.0.2. Export
uses authoring initial states, never transient simulation values. A file import
starts a new simulation epoch even when its circuit is identical to the previous
one. Existing metadata, inverse connection groups and 64-bit position keys are
retained by the adapter.

## Quick simulation demonstration

Select **Write trigger**, open **Runtime**, choose **Reset simulation**, **Queue
ON**, then **Run**. The destination Display becomes `Status: READY`; its saved
initial text is still `Status:`. The delay completes at 501 ms in this ideal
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

To rebuild the shipped JS bundles, install the dev dependencies and run:

```sh
npm run build:native
npm run build:offline
```

The SVG drawings are preserved under `source/` and `assets/icons/logic/`. Native
SDK sources/licenses are under `vendor/sdk/`. See `vendor/THIRD_PARTY_NOTICES.md`,
`references.lock.json` and `docs/QUALIFICATION.md` for provenance and exact scope.
