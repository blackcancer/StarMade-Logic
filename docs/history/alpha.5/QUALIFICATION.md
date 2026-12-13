# Qualification — 0.1.0-alpha.5

Date: **2026-09-23**. This is an actual implementation and execution report, not a
complete native-game compatibility or V1 acceptance certificate.

## Delivered scope

The user-facing Symbols gallery is removed. Game block identity selects the fixed
internal SVG artwork. Signals uses digital step waveforms instead of ON/OFF cells.
The Native 3D tab executes the actual StarMade-3D library, its native shader corpus,
real game textures and Display panel pipeline. Straight octagonal logic links use
a source-derived ConnectionDrawer adaptation. The packaged real Decoder supports
SMTPL exchange in both the portable HTML and the optional local-server edition.

## Executed environment

Linux; Node.js 22.16.0; Chromium **144.0.7559.96**; Playwright. Native browser checks
ran in **headed Chromium through Xvfb with SwiftShader**, because the default
headless GPU path was unavailable. No managed browser policy was changed.
The packaged HTML was loaded into an empty browser document with `set_content`;
real native assets were provided through the application's actual directory file
input. This does not certify HTTP browser navigation, which the managed container
blocks. Separate tests exercised actual loopback HTTP sockets and resource routes.

## Executed checks

| Campaign | Result | Evidence |
|---|---|---|
| Source syntax/reference lock plus application regression tests | **140 passed, 0 failed, 0 skipped** | `evidence/alpha5/validation.txt` |
| Actual Decoder binary integration / independent minimal byte vector / renderer bundle / runtime integrity | **4 passed, 0 failed** | `evidence/alpha5/integration.txt` |
| User-supplied smooth SVG integrity and reproducible preparation | **7 passed** | `evidence/alpha5/assets.txt` |
| Core ES2023/JSDoc type check | PASS | `evidence/alpha5/typecheck.txt` |
| Real browser 2D/offline/worker campaign | **12 checks passed** | `evidence/browser-offline.json` |
| Actual native GPU/SMTPL/directory-input browser campaign | **14 checks passed** | `evidence/alpha5/browser-native.json` |
| Actual installation resources through loopback HTTP and native ZIP decoding | **19 resources delivered and checked** | `evidence/alpha5/native-installation.json` |
| Positive Display/delay CLI scenario | PASS | `evidence/alpha5/scenario.txt`, `evidence/demo-scenario.json` |

No mocked codec or renderer is used by either delivered application edition.
Synthetic unit fixtures remain clearly identified and are not native-game proof.

## Native browser observations

The actual game configuration resolved **1516 block definitions**. The example
produced **9 native block meshes, 6 native-style connection tubes and 2 native
Display panels**. These are observed render objects, not placeholder counts. The
Display connection is filtered according to the native drawing flag; control-link
count and visible native tube count are not supposed to be identical.

The tested sequence loaded user-selected assets, compiled shaders, ran the actual
simulation worker, changed native block texture states, displayed `Status: READY`
on the destination panel, synchronized raycast picking with the list/inspector,
focused a Display, orbited/zoomed without authoring edits, toggled links, captured
a real PNG, paused frames when hidden, exported actual SMTPL v5 and re-imported it.
Re-import starts a new simulation epoch, even for identical circuit contents.
Initial authoring text/state remains unchanged by the simulation and export.

Both browser campaigns observed **zero JavaScript errors** and **zero HTTP/CDN
requests**. The native campaign additionally observed **zero shader/console
errors**. Required game resources were read from the explicit file selection.
Screenshots under `evidence/screenshots/` are browser captures, not generated
mockups or edited substitutes. Native PNG capture is also retained separately.

## Coverage

The current V8 campaign over loaded production modules under `src/**/*.js` reports
**100.00% lines, 98.17% branches, 100.00% functions**. The new native connection
geometry module reports 100% for all three metrics. No coverage-ignore directives
were introduced to obtain the result.

This scope excludes browser DOM/render lifecycle modules under `web/`, CLI/build
scripts, vendor SDK internals and the native Java game. Actual browser execution
and visual checks are separate evidence, not a claim of full UI branch coverage.
The native asset host and existing modules still have uncovered branches.

## Provenance and resources

The actual SDKs and build tools came from existing GitHub Actions artifacts.
Source commits, packaging commit, artifact IDs and archive hashes are pinned in
`references.lock.json`. Generated runtime digests are in
`vendor/runtime/checksums.json`. No remote repository was changed in this turn.

No game textures, shaders, models or **font files** are included in the release.
They remain in the user's selected installation. The HTML includes only program
code and the user-provided smooth SVG symbol pack. Dependency sources/licenses are
included in the source archive; runtime use does not require npm installation.

## Remaining limitations / not qualified

- The actual game executable was not run. Native template acceptance in-game and
  independent native circuit traces remain unqualified.
- Simulation remains the bounded source-derived ideal-event subset. Full sensors,
  general Java regex, arithmetic/custom-variable semantics and physical block-data
  replacement are not complete. The 3D renderer does not extend those semantics.
- Native rendering uses Default/128 assets and encoded block styles 0–6. Detailed
  LOD models, other/custom texture profiles and larger assemblies need additional
  integration; unsupported cases fail explicitly, never draw generic substitutes.
- The native shader/material pipeline is integrated, but full game lighting,
  shadows, driver equivalence and pixel-for-pixel frame parity are not certified.
  Current view lighting uses fixed preview sun settings and no invented voxel
  light contribution. Display rasterization retains SDK/browser metric limits.
- The scene budget of 10,000 blocks is a safeguard, not a performance guarantee.
- Chromium HTTP navigation remains blocked in this environment. Socket-level HTTP
  tests and portable native-GPU execution passed independently.

## Reproduce

```sh
npm run validate
npm run test:integration
npm run test:coverage
npm run typecheck:core
npm run test:assets
npm run demo:simulation
python tools/browser-offline.py
```

With a matching game installation, set STARMADE_DIR, then run:

```sh
npm run test:native:installation
xvfb-run -a python tools/browser-native.py
```

The latter command requires Linux Xvfb; on a desktop with a display, run the Python
script directly. Missing environment/assets cause the campaign to fail, not skip.
Historical alpha.4 qualification is retained under `docs/history/alpha.4/`.
