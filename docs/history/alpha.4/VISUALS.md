# Smooth 2D symbol integration

## Boundary

`LogicSvgRegistry` owns the smooth shape records, not gameplay semantics.
`BlockVisualRegistry` resolves actual native block types through the explicit
installation catalogue. The renderer and construction exports share that path.
The simulator owns transient activation; the authoring document owns initial
activation. The 3D renderer must remain separate and use native game materials
and native-style logic-link rendering, not these simplified SVG faces.

## Data sources

- User artwork: `source/StarMade-Logic-SVG-2026-09-23.zip`; original SHA-256 is
  recorded in `assets/icons/logic/manifest.json`. Only `smooth/` is used in the
  production icon layer; `pixel/` and `source-tiles/` remain archive references.
- Binding source: user Library `StarMade Modding/StarMade.zip`, specifically
  `StarMade/data/config/BlockConfig.xml` and `BlockTypes.properties`. File hashes
  are recorded in `assets/block-visual-catalogue.json` alongside the 33 extracted
  catalogue entries. Not every entry has a matching symbol.
- Activation rule: `blackcancer/StarMade-3D` commit
  `237f95687c6fac468728c71240ca300243bc2db0`,
  `src/starmade/blockConfig.ts`, `resolveStarMadeBlockTextureId`:
  `hasActivationTexture && !active ? baseTextureId + 1 : baseTextureId`.

The bundled BlockConfig snapshot is installation-specific. It is not evidence
that every future fork/modded configuration uses these IDs or assignments.

## Contracts

A family has a shared geometry fingerprint and one or more source texture IDs.
All shape attributes, paths, circle coordinates and root stroke settings match
the supplied smooth files. Master symbols replace only source color and repeated
accessibility IDs; they do not fit new curves or convert pixels into rectangles.

Runtime color is resolved using the source texture's original SVG color. No
hardcoded global color → logical-state guess is made. Only uniform six-face
entries are automatically mapped by this lightweight 2D adapter. Multi-face
entries need an explicit native face decision in a later catalogue integration.

`createLogicSvgElement` builds DOM nodes without innerHTML and without external
resources. `serializeLogicSvg` embeds the same records into printable SVGs.
Public descriptors are immutable and must come from the registry; arbitrary SVG
strings are not accepted. Exported text is XML-escaped independently.

Unknown native types and missing SVGs remain visible and selectable, retain all
saved data, and show their numeric identity with a reason. Display 479, texture
377, is deliberately not bound to the unrelated 426 data-panel drawing.

## View synchronization

A worker response updates list, schematic and inspector icons from its current
states. Layer/timeline views render that same snapshot. Initial export functions
read the authoring document without runtime parameters; they never serialize the
live DOM. Layer selection and diagram dragging do not change physical positions.
Physical edits invalidate the simulation. Presentation-only edits preserve it.

After undo/redo, selection is normalized before refreshing views. Stale DOM rows
are ignored when their block no longer exists, preventing the removed-selection
exception found and fixed during the real browser campaign.

## Trace fidelity

Every trace entry now includes `dispatchIndex`, a chronological processing
ordinal distinct from causal `event`. Snapshots include
`traceOmittedFromSnapshot` separately from `droppedTrace`. The event timeline
uses explicit unknown cells when previous records are unavailable or there is a
hole in retained dispatch order. Equal timestamps are not merged. Column spacing
is event order, not a claim about real elapsed time or server ticks.
