# Architecture update — alpha.5

The fixed SVG registry remains internal; its former gallery is removed. Signals
uses digital waveform geometry. `web/native/runtime.js` owns the actual
StarMade-3D scene, with `native-controller.js` handling lifecycle and UI selection.
`local-assets.js` reads user-selected game resources in the standalone page;
`src/server/NativeAssetHost.js` supplies an equivalent read-only local HTTP
manifest. `scripts/build-native.mjs` builds the real browser/Node SDK bundles.
All state still flows from LogicDocument and the detached simulation worker.
Opening any file terminates the previous simulation epoch before showing it.

Historical architecture below describes the original foundation. Current native
rendering details and limits are specified in NATIVE_VIEW.md.

# Architecture — authoring and isolated event simulation

## Single source of authoring truth

`LogicDocument` owns persisted circuit data. Its constructor validates and copies a
snapshot; accessors return detached records. Every editing method returns a new
validated document. Neither the UI, a renderer nor a simulator owns a second
editable graph.

Each physical block has a stable record identity and a native integer position.
`layout` is the independent 2D placement of its symbol. Connection groups and
controller endpoints also have identities; those identities survive movement,
undo/redo and `.smlogic.json` persistence. SMTPL itself does not store editor IDs, so
reimporting a standalone template assigns new editor identities.

Native connection groups are represented as target → controller positions.
`getEdges()` supplies a controller → target view, with both positions and nullable
block identities. External endpoints must not be omitted merely because the
selected template volume does not contain their blocks.

## Ownership boundaries

| Module | Owns | Must not own |
|---|---|---|
| `model/LogicDocument.js` | Authoring structure and atomic edits | Game scheduling, filesystem, Three.js objects |
| `model/CommandHistory.js` | Undo/redo and content savepoints | Partial mutable graph patches |
| `model/RuntimeState.js` | Detached current activation/text | Persisted initial state, native behavior claims |
| `adapters/ProjectFile.js` | Editor JSON schema and budgets | Native binary encoding |
| `adapters/SmtplAdapter.js` | Explicit SDK contract conversion | A second SMTPL codec |
| `export/ConstructionPlan.js` | Generic schematic and placement/link schedules | Layout-to-physical coordinate inference |
| `server/app.js` | Loopback HTTP, bounded in-memory I/O | Writing an installation or exposing arbitrary paths |
| `web/app.js` | Selection, inspector and user interactions | Authoritative independent circuit data |
| Future renderer adapter | Visual state and object lifetimes | Rewriting files or executing gate semantics |
| `simulation/LogicSimulator.js` | Source-derived subset, bounded queue and transactional runtime changes | Native fidelity claims or authoring edits |
| `simulation/ScenarioRunner.js` | Stimuli, assertions and every-event invariants | Renderer or timing guesses outside the model |
| `simulation/SimulationSession.js` | Bounded serialized worker protocol | UI state, files or a second editable document |
| `web/simulation-ui.js` | Playback controls and read-only state overlays | Mutable graph ownership or native binary encoding |

## Transaction semantics

A physical move validates its destination before creating a committed replacement.
It remaps every text and inventory position and every incoming/outgoing endpoint.
Moving into a retained external endpoint or orphan record is rejected; such a merge
requires an explicit future repair operation. Diagram movement changes only layout.

Deletion is explicitly cascading and undoable. Disconnect removes one endpoint by
identity and keeps an empty target group, preserving the distinction available in
the decoded format. Schema validation rejects duplicate physical positions and
text keys because neither can be represented unambiguously by current lookups.
Duplicate groups and edges are retained; diagnostics report duplicate directed
edges rather than silently deduplicating the file.

History commits only validated return values. Failed transformations, no-ops and
canceled imports do not commit partial data. The savepoint refers to the actual
snapshot written, not necessarily the current snapshot after an asynchronous save.
A newer authoring session cannot be marked saved by an older session's file picker.

## Display state

1. `LogicDocument.texts[].initial` is the original/persisted raw text.
2. `RuntimeState` contains current raw text supplied by the simulator.
3. A future StarMade-3D adapter will produce rendered Display sections.

An absent record (`null`) differs from an empty string. Raw control characters,
Unicode and Display markup are not evaluated or normalized during project saving.
SVG escaping changes only the exported presentation. `RuntimeState` itself remains storage-only. `simulation/DisplayOperations.js` executes
the supported text operations without mutating its arguments; `LogicSimulator`
validates and commits their effects as part of a bounded event transaction.

## Budgets and scale limitations

The model limits documents to 100,000 blocks, 500,000 links and 500,000 cumulative
inventory filter entries. JSON and HTTP input are limited to 64 MiB. These are
rejection limits, **not validated performance targets**. Immutable full-snapshot
history can be memory-heavy; large-circuit storage and virtualization are not
qualified yet. The default history retains at most 100 transactions.

SVG generation rejects more than 5,000 blocks or 20,000 edges explicitly. The UI
lists at most 500 matching blocks, offers the first 500 blocks in its target picker,
and displays 200 incident edges, with visible truncation notices. The document and
CSV/project exports are not truncated. Large-circuit connection authoring requires
a future searchable/virtualized picker.

## Simulation ownership and synchronization

A module worker owns the mutable execution queue and runtime. The UI sends a
validated project snapshot and bounded commands; each response is associated with
an epoch and request ID. Reset terminates the old worker before creating a new
identity, so old responses cannot contaminate a later session. Only one request
is in flight. Automatic playback is a sequence of batches of at most 128 events.

A simulation fingerprint includes topology, native states, raw initial texts,
metadata, versions and profile. Labels and symbol layout are excluded. Physical
edits invalidate the session; diagram drags leave simulation time intact. The
runtime never passes through `CommandHistory`, and exports read only its document.

Display source adjacency is compiled from physical cells. It is rendered as a
dashed derived relation, separate from explicit native connections. Ambiguous
source selection is a blocking diagnostic, not an arbitrary automatic decision.

Transaction preparation checks all Display outputs and downstream queue capacity
before committing activation or text. Aggregate prepared text, pending payloads,
trace size and execution counts are bounded. A terminal fault leaves the failing
event's state uncommitted; previous events are not rolled back. These are explicit
workbench safety semantics, not a claim of native error-recovery parity.

See [SIMULATION.md](SIMULATION.md) for the supported source-derived behavior and
all differences from full native scheduling. SDKs are not required for synthetic
project/scenario execution. They remain the only path for native I/O and rendering.

## Not implemented in this release

Native catalogue loading, block-pair legality, native gate symbols, 3D rendering,
3D editing/picking, full native clock/event scheduling and collection behavior,
sensors/environment simulation, general Java regex, Display arithmetic and custom
variables, dynamic ship telemetry, native-game-qualified traces, hierarchical
subcircuits, native rotations/rebase/resize, and complete fabrication packages
with layer-by-layer native assembly instructions.

SVG and CSV are useful first construction outputs, not the full planned fabrication
package. DOM/visual smoke tests remain blocked in the delivery environment, and
real SDK/game acceptance is not replaced by the local simulation tests.
