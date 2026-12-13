# Native 3D editor — alpha.10

This preview changes direct interaction and workspace layout. The immutable authoring document, real StarMade-3D geometry, Decoder, game asset allowlist and simulation remain the same.

## Interaction

- Click a block to select it; Ctrl or Shift click toggles it in a group. Click empty space to clear the selection.
- Choose a native component picture to arm a placement brush. Click an exposed axis-aligned face or the Y work plane to place. Esc stops placing. R and Shift+R rotate the brush.
- Right-click a block for Select, Inspect, Use as brush, Connect from, Disconnect from, Duplicate, Delete and Focus. Right-click empty space for palette and Fit. The menu supports arrow keys, Home, End, Enter and Esc; Shift+F10 opens it from the canvas keyboard focus.
- Delete removes the selection, with confirmation for multiple blocks. Ctrl+Z undoes; Ctrl+Shift+Z or Ctrl+Y redoes. Ctrl+D opens the existing duplicate dialog. C and Shift+C start a directed connection or disconnection from the selection; the next click chooses the target and returns to selection.
- Hold left on a block and drag to move on X/Z; Shift maps mouse movement to Y. The preview indicates validity; release commits one undoable move. Escape or lost focus cancels. Right drag orbits; middle drag pans; the wheel zooms. The renderer always uses native build lighting.
- Selected blocks are amber; their directly controlled children are violet, following StarMade. The work grid follows the camera rather than a predefined project size.
- Expand 3D or Alt+Enter gives the native scene the browser viewport. Components (P) and Inspector (I) open as optional drawers. The normal 3D view also hides the 2D-only trace and diagnostics panels to reclaim height.

## Evidence and limits

The real offline HTML was run in headed Chromium with SwiftShader and `/srv/StarMade`. The browser acceptance checks resource loading, context actions, Delete/Undo, brush placement, the expanded viewport, palette/inspector drawers and duplication entry. See `evidence/editor/browser-editor.json` and `evidence/editor/native-editor-expanded.png`. `npm run validate` and `npm run test:integration` also pass.

The deployed `https://initsysrev.net:8005/` was opened separately in headed Chromium on the server host: the native scene rendered and the expanded layout worked. This is a public-URL transport check from the host, not an independent remote-client performance measurement.

The blocking editor recipe is `npm run test:browser:editor` with `STARMADE_DIR`, a local Playwright package and headed Chromium. The test exits nonzero if an assertion, renderer initialization or browser JavaScript error fails.

The blocking coverage gate covers all owned application modules per file at 100% lines and branches. See the current `evidence/full-coverage` reports, plus alpha.10 native gesture acceptance. Historical preview recipes above describe earlier releases.

Freehand wire routing and full native-game behavior certification remain outside this editor release. Native template coordinates are signed 16-bit; removing project grid dimensions does not remove that file-format limit.
