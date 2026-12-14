# Circuit construction and documentation — alpha.6

## Shared authoring operations

`src/commands/CircuitEdits.js` operates on immutable `LogicDocument` instances.
A UI command commits one new document through `CommandHistory`. A failed command
leaves both the original snapshot and undo/redo history unchanged. Simulation
snapshots are never inputs to these operations.

| Operation | Identity and metadata contract |
|---|---|
| `moveBlocks(document, ids, delta)` | All selected destinations are checked together, including vacated cells; each attached record and both ends of each link move once. IDs, orientations and initial values stay unchanged. |
| `moveSymbols(document, ids, delta)` | Presentation-only translation; physical positions, metadata and the simulation fingerprint remain unchanged. |
| `duplicateBlocks(document, ids, delta)` | New block/group/edge IDs; copies selected initial values and attached metadata. Copies internal links only, including explicit empty groups. Reports crossing-link count without altering originals. |
| `removeBlocks(document, ids)` | Explicit cascading deletion of selected blocks, attached records and incident links; unrelated orphan metadata survives. |
| `resizeVolume(document, dimensions)` | Changes inclusive cell counts without moving the retained native minimum. Rejects clipping and overflow; never silently rebases imported negative coordinates. |
| `connectedBlocks(document, startId)` | Selection convenience: undirected explicit-link component plus resolved Display-source adjacency. Does not manufacture native connections or resolve ambiguous source cases. |

Physical edits invalidate simulation. Label/layout/selection changes do not. A
newly imported document starts a new simulation epoch, even with identical bytes.

## User interaction

Ctrl/Command/Shift-click toggles a block in the list, schematic or native scene.
The inspector edits the **primary block only**, visibly identified when several
blocks are selected. Move/duplicate actions operate on the complete selection.
`Circuit`, `All` and `Clear` provide predictable scope changes. Deleting or undoing
creation reconciles stale selected identities before any inspector/render refresh.

The native view selects blocks directly. Choosing a component arms a placement
brush; Escape returns to selection. Right-click opens contextual actions, including
connection and disconnection from the pointed block. The next click chooses the
target, after which selection resumes. Disconnecting removes the recorded edge(s)
for that ordered pair. Native block-pair legality remains a separate gate: a
structurally valid edge is not automatically a game-legal circuit.

In the native view, left or right drag orbits, middle drag pans and the wheel zooms.
Delete removes the selection. Escape closes the context menu or cancels pending
authoring intent. A cancelled pointer or drag never commits a click action.
No pointer capture or renderer callback modifies the document outside the host's
explicit command handler.

Placement uses the real block geometry and shader. The preview targets an exposed
axis-aligned face or the chosen horizontal Y plane. Sloped faces are not silently
rounded into a new placement direction. Unsupported type/model/orientation, occupied
cell, out-of-volume coordinates and orphan/external reservations prevent placement.
Preview geometry is temporary; a final click is revalidated before committing.

Whole-circuit physical rotation, reflection, optimized packing and drag gizmos are
not implemented by these translation tools. Imported orientations stay preserved;
a duplicated block is not silently reoriented.

## Rendering lifecycle

Native geometries are keyed by type, orientation, HP and activation. Position-only
changes translate existing meshes. Link geometry rebuilds only when its topology
or physical endpoints change. Display panel objects survive text/state changes;
position/orientation changes recreate the affected panel with the SDK face frame.
These are allocation/rebuild rules, not measured large-circuit frame-rate promises.

Undo can recover from a model error without reloading a selected game folder.
Shader/GPU/resource failures remain explicit and may require asset reload. No
unresolved model is drawn as a generic substitute.

## Printable dossier

`exportConstructionDossier(document, { generatedAt? })` returns standalone HTML
with no scripts, remote files, font files or raster icon dependencies. It includes
one materials/overview section, a schematic, occupied Y layers, placement schedule,
directed links, resolved Display-source dependencies, exact JSON literals for the
initial texts, retained metadata, findings and an unexecuted commissioning checklist.

The SHA-256 identifies the **exact UTF-8 bytes produced by `writeProject`**, including
layout and names. It is not a semantic-only hash, digital signature, native template
hash or proof of game acceptance. The deterministic output has no timestamp unless
one is supplied. The UI explicitly supplies its export timestamp.

The portable 4 MiB-bounded SHA-256 implementation is compared with independent
Node crypto and Python hashlib, including padding boundaries and maximum-size input.
It follows FIPS 180-4 SHA-256, not a replacement non-cryptographic fingerprint:
https://csrc.nist.gov/pubs/fips/180-4/upd1/final
WebCrypto is unavailable in some embedded non-secure browser documents:
https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest

The current print guard is 1000 blocks, 5000 links, 64 occupied layers and 4 MiB of
serialized project content. This avoids producing a deliberately truncated dossier.
Tables may paginate; headings repeat. Diagrams are explicitly not to scale, and the
exact numeric schedules take priority when reconstructing large or sparse circuits.
A readable sample PDF is generated from the actual application's exported HTML by
`tools/browser-dossier.py`. Browser printing, not a PDF runtime library, creates it.

No block state or Display text from an active simulation enters the build dossier.
`NOT RUN` on commissioning rows must not be rewritten as PASS without independent
evidence. The sample is a reconstruction aid, not an electrical safety document.

## Native/browser reference boundaries

The integrated renderer remains StarMade-3D 1.4.2 / Three r164.1. The host uses actual
raycaster face normals and pointer event/capture behavior. Reference documentation:
https://threejs.org/docs/pages/Raycaster.html
https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events

Authoring integration tests use the actual portable HTML, worker, native shaders,
selected folder resources and Decoder. The managed environment's blocked HTTP
browser navigation is not bypassed; genuine loopback transport is tested separately.

## Schematic legend and native links

The face atlas in `data/textures/block/Default/64` and the installed
`BlockConfig.xml` identify the AND, OR and NOT silhouettes (tiles 437, 435,
433), timer (439), pressure plate (429), wireless (445), toggle (441),
shuffle (612), area controller (432) and sensor (614). The one-shot timer
adds a 1 because both timer types use tile 439. The single contact on each
side can carry multiple relationships. The number of leads painted on a
game texture has no bearing on the number of relationships.

Spots (427/428 and 443/444), screens, lenses, track surfaces and generic
chevrons use functional drawings. A rail arrow denotes its function in
the schematic. Consult the layer plans in the PDF, Layers or 3D for its world orientation. A symbol
does not imply that physical behaviour is simulated. Unknown types retain
their numeric identifier. Regenerate the paths with VectorCraft CLI 0.25.3
and `python3 scripts/schematic-vectors.py` against the matching installation.

CopyArea stores each destination with its controllers. Each drawn arrow
follows one of these controllers to that destination. Colour identifies
the controller. Hover a cable to trace just that link. Bridges cross without
connecting. A reciprocal relationship needs its own record. If a link cannot
be drawn independently, the amber list below the diagram gives the endpoint
references. Hover a shortened pair for the full references. Move the relevant
symbols to provide more room. New SMTPL imports with over 64 relationships
start with wider spacing. Saved diagrams retain their layout. Above 300
relationships, the existing summary and connection export apply.

## Rebuilding from the PDF

The default drawing includes each occupied Y layer after the schematic.
Read +X to the right and +Z down. One square equals one block. The numbers
on the axes are project coordinates. Blank squares preserve gaps. If a
layer spans multiple sheets, the grid origin stays fixed across layers.
Only occupied tiles print. The optional connection list names the matching
sheet for each endpoint.

For Rail Basic (#662), an arrow and a signed axis show travel. A dot in a
circle marks +Y and a cross in a circle marks -Y. A question mark indicates
an unsupported orientation. The number after o is the native orientation
code. Other blocks retain their symbol and native code.

If a saved preset omits layers, enable Layer plans with rail directions
under Construction sheets & layout and save the defaults again.

## Rectangular arrays

For a 5 × 4 outline in the X/Z plane select the top-left block and use Duplicate selection. Enter 4 extra copies per row and 4 rows including the original. Set the copy step to (1, 0, 0) and the row step to (0, 0, 1). Enable Outline only. The preview includes the original and 13 new blocks. Clearing the option adds all 19 copies instead. Existing interior blocks remain untouched in outline mode.

For a subcircuit, choose steps large enough for each copy. The boundary applies to the array of copies. Every copy keeps its complete set of selected blocks, associated data and internal links. A collision stops the entire operation. Undo reverts it in one step.
