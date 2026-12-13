# StarMade-Logic — 0.1.0-alpha.4

A local circuit workbench for StarMade: authoring, source-derived event simulation,
Display text debugging and construction exports. This release integrates the
user-supplied **smooth SVG pack dated 2026-09-23** into the actual application.
It is not a release of a fully qualified native-game simulator or 3D renderer.

## Start immediately

Open **`offline/StarMade-Logic.html`** in a modern desktop browser. It contains the
actual workbench, the smooth geometry and the dedicated simulation worker. No
installation, CDN, network connection or Node.js is required for this edition.
Project JSON, simulation and SVG/CSV exports work offline. Native SMTPL I/O and
native StarMade-3D rendering remain unavailable in this edition.

Alternatively, use Node.js 22.16+ from the extracted directory:

```sh
npm start
```

Open `http://127.0.0.1:3848/`. The local host requires no npm packages for ordinary
2D authoring/simulation. Optional SMTPL operations require the separately built
Decoder SDK (`npm run sdk:install`, then `npm run test:integration`). The source
pins from alpha.2 are retained; those SDK builds were not available in this
qualification environment.

## Try the example

Choose **Runtime** in the inspector, then **Reset simulation**. Select **Write
trigger**, choose **Queue ON**, then **Run**. The nine-block example processes
eight events on the ideal clock; the destination Display becomes `Status: READY`
and the delayed branch reaches its state at 501 ms. These are source-derived
model results, not a measurement of a running game server.

Select **Initial** to verify that the destination's saved text is still `Status:`.
Project/SMTPL/construction exports use those initial values, never silently the
transient simulation values. Simulation traces are a distinct export.

## Included in this release

| Area | Implemented behavior |
|---|---|
| Smooth symbols | 16 master geometries from 26 source variants; paths, curves and dimensions retained without raster tracing |
| Block identity | Installation-backed type → face texture → symbol mapping; labels never change symbol identity |
| State updates | Source-state colors update in the list, schematic, inspector and layer view |
| Authoring | Block palette, explicit type entry, properties, connections, undo/redo, layout dragging, zoom and pan |
| Views | Connection schematic, physical 2D layer plan, causal event timeline and source-symbol gallery |
| Exports | Standalone SVGs with embedded shapes, project JSON and construction CSVs |
| Runtime | Existing bounded worker simulation, Display operations and causal traces; new chronological trace metadata prevents false reconstruction across omissions |
| Offline | Self-contained build of the real client and worker, not a screenshot mockup |

## State and identity corrections

In the supplied installation profile, activation-textured pairs use the base
texture when **ON** and `base + 1` when **OFF**. The associated source variants
are blue and orange respectively. This corrects the earlier icon-only package's
reversed ON/OFF assumption. The rule only applies when `hasActivationTexture` is
true; small fixed-color controls do not inherit it.

Texture 441/442 is the supplied Flip Flop face, 612/613 is the Randomizer face.
A module of type 405 named “Memory output” continues to display the activation
symbol. The Display Module uses texture **377** in this installation; this pack
does not supply that glyph. The workbench shows an explicit `#479` placeholder,
not the unrelated texture-426 data-panel symbol. The Display's text behavior is
unaffected by its absent icon.

The catalogue is a versioned snapshot from the user's supplied installation, not
a universal binding for every modded BlockConfig. Multi-face icons without a
resolved native face and unknown symbols remain explicit diagnostics.

## Development and verification

```sh
npm test
npm run typecheck:core
npm run test:coverage
npm run demo:simulation
python -m unittest discover -s test -p assets_test.py -v
```

The application and node tests have no external runtime dependency. Rebuilding
the offline edition needs the pinned TypeScript development dependency:

```sh
npm install
npm run build:offline
```

`npm run icons:build` regenerates icon assets from the checksum-locked original
SVG pack. It uses Python's standard library only. Runtime integration remains
JavaScript ES2023 with JSDoc. `npm run test:browser:offline` uses Python Playwright
and a locally installed Chromium (`CHROMIUM_PATH` can select its executable).
`npm run test:browser:http` is a separate real-HTTP navigation campaign.

## Qualification and limitations

See `docs/QUALIFICATION.md`, `docs/VISUALS.md` and `evidence/`. Screenshots in
`evidence/screenshots/` are actual Chromium captures of the offline workbench,
not generated images. No browser management policy was removed or overridden.

The native **3D view is not connected**. Its tab is explicitly unavailable; no
abstract cube scene is presented as native StarMade rendering. Native SMTPL
acceptance, native renderer parity and game-trace parity still require their
separate SDK/game campaigns. Sensors, general Java regex, arithmetic Display
commands, custom variables, wireless and other unsupported behaviors retain
explicit limits from alpha.2.

## Provenance

Executable baseline: the delivered `0.1.0-alpha.2` source archive. The alpha.3
screenshots were available as visual references, not as a recovered executable
source baseline. This release independently implements the layer/timeline views
and tests them with the integrated icons. Existing project schema 1 is retained.
No GitHub repository was modified by this archive delivery.

Your original SVG ZIP is preserved under `source/` and its production geometry
is verified against it. Artwork provenance and distribution permissions remain
those of the provided assets; no new license over game artwork is implied. No
game font files or complete game installation are bundled.
