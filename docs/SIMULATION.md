# Simulation contract — alpha.7

## Status and provenance

The versioned model is **`source-derived-ideal-ticks-v4`**. It executes a bounded
subset of StarMade logic rules in an ideal integer server-tick scheduler. Every
snapshot and scenario result carries the native source commit and
`nativeGameQualified: false`. This flag cannot be changed by a project or scenario.

Reference: `blackcancer/StarMade-Open` at
`e5a3b49d86943c4d618cea6512e28fa0b95901df`.

| Source path below `src/main/java/` | Contract inspected |
|---|---|
| `org/schema/game/common/controller/elements/activation/ActivationCollectionManager.java` | AND, OR, NOT, flip-flop, propagation on change |
| `org/schema/game/common/controller/elements/activation/AbstractUnit.java` | Queued propagation, causal parent and queue safety |
| `org/schema/game/common/controller/elements/activation/ActivationElementManager.java` | Manager/collection lifecycle boundary |
| `org/schema/game/common/controller/elements/ExpressionEvaluator.java` | Display arithmetic grammar, functions and bounds |
| `org/schema/game/common/controller/SendableSegmentController.java` | Delayed activation, Display source adjacency, replacements, text commands |
| `org/schema/game/common/data/element/ElementKeyMap.java` | IDs and normalization of all door variants to collection type 122 |
| `org/schema/game/common/controller/elements/door/{DoorCollectionManager,DoorUnit}.java` | Collection-wide activation through non-delegating updates |
| `org/schema/game/common/controller/elements/ElementCollectionCalculationThreadExecution.java` | Six-face neighboring collection membership |
| `org/schema/game/common/data/SendableGameState.java` | Display limits depend on server configuration |

No runnable StarMade process supplied expected traces for this delivery. Tests
specify synthetic expected outcomes independently of simulator output. The
code comparison is a basis for the subset, not evidence that every native ordering,
collection, mod hook or lifecycle detail has been reproduced.

## State and event ordering

`LogicSimulator` owns a frozen document revision, compiled topology and detached
`RuntimeState`. The document remains immutable throughout execution. Initial raw
texts and active bits are copied literally; gates are **not automatically settled**.
A deliberately inconsistent initial circuit stays inconsistent until relevant
input events are dispatched. The demo therefore initializes its NOT path explicitly.

The priority queue sorts by ideal `at` timestamp, then monotonically assigned
`sequence`. The second key provides stable FIFO tie-breaking. Children carry
`cause`, `sourceId` and `edgeId`. Prequeued stimuli at the same timestamp precede
children that are enqueued later. This deterministic ordering is **our workbench
contract**, not a certified reproduction of native hash-map iteration or actual server update timing.

Sequence IDs are not processing ordinals: a later-enqueued event may execute
first because it has an earlier deadline. `lastEventId` and an invariant's `event`
refer to the real causal sequence. Zero denotes the initial state.

| Block | Ideal-event rule |
|---|---|
| Activation 405 | Set incoming state; emit only on state change |
| AND 408 | Incoming boolean AND all current controller states |
| OR 409 | Incoming boolean OR any current controller state |
| NOT 410 | Invert incoming boolean |
| Flip-flop 667 | Each true event toggles old state; false retains old state |
| Delay 407 | Delegated inputs defer and coalesce by block; direct testbench input does not defer |
| Non-repeating delay 406 | One delegated event per root signal lineage; release after 14 nominal server ticks |
| Button 666 | A rising signal is propagated and the button resets itself after 14 nominal server ticks without a falling output |
| Doors / forcefields (40 installed variants) | Set the addressed block and queue non-delegating updates for every member of its six-face-connected collection; never emit a logic signal |
| Random 979 | One seeded 50% draw for each received signal; default seed 1, configurable in the API |

A gate with no outgoing connection still evaluates in this workbench. Native
activation-manager creation and unloaded collection behavior are not reproduced.
Logic propagation uses explicit edges. The door/forcefield receiving collection is
the exception described below; other adjacent non-Display blocks do not acquire wires.

### Delay

The inspected native condition releases a stored activation when elapsed time is
strictly greater than 500 ms. The server loop targets 37 ms per update
(`NetUtil.UPDATE_RATE_SERVER`), so the first nominal tick that satisfies it is
**tick 14** (14 × 37 = 518 ms). The workbench counts these integer server ticks.
Real server load and timer alignment can shift the observed game tick; this is
a nominal discrete model, not a measured in-game trace.

For a delegated input, a newer pending input replaces the previous input for that
block. Superseded heap entries remain bounded pending work and appear as
`cancelled` trace events. A direct `send()` is an explicit testbench activation,
not a delegated edge, so it acts immediately on a delay block. This distinction
must not be hidden in test scenarios.

Wireless destination metadata, native loop
suppression and cross-entity scheduling are not implemented. General loops are
allowed under the ideal model but stop with a terminal fault at the configured
session budget; they do not freeze the caller indefinitely.

The inspected rail-clock template contains Rail Basic 662 and Rail Speed
Controller 672. Native rail orientations determine a closed route through its
four rail blocks; the initial speed controller has zero of one activation modules
active. The workbench now displays that route and controller state after import.
The same decoded circuit opens as the default editable project. Its Signals view
shows all 22 initial digital states, and the native 3D view renders their initial
activation through installed StarMade textures. The timeline scrolls at a readable
size instead of shrinking every lane into the viewport.
Actual movement also needs a docked entity, mass and server timing absent from
SMTPL. Import and byte-for-byte export are verified. The strict simulator reports
five unsupported rail participants. The browser can explicitly preview a single
manual contact moving around the oriented closed loop; entry activates its rail
signals before exit deactivates the previous rail. Its Next/Previous/Play/Pause
controls show one ideal signal event per step. Previous, Next and the visible
playback cursor revisit every generated step without deleting prior frames; Next
generates a new event only at the end of the history. The history lasts until
reset or a circuit change. This preview bypasses dock physics and speed control, so its playback rate
is unrelated to the clock frequency in StarMade. Preview requires one closed loop
without a signal target shared by consecutive rails; other rail topologies stay
blocked until their native contact behavior is modeled.

The playback cursor drives the schematic's live symbols, the selected physical
layer's live block states and the native 3D block geometry. An already loaded 3D
scene also follows cursor changes while another tab is visible. The playback
toolbar remains available when the 3D workspace is expanded.

## Receiving door and forcefield collections

The 40 variants carrying `<Door>true</Door>` in the installed BlockConfig are
registered explicitly, including Plex/Glass/Blast doors and red, blue, yellow,
green and purple forcefield shapes. The pinned config SHA256 is
`913ce2895315da19b8d5a69bce79ea5497e45b8202fd976716fccae2f2d880e8`;
the type IDs come from the accompanying `BlockTypes.properties`.

All these variants join the same collection by six-face adjacency; diagonal
contact does not join collections. A delegated input writes the addressed block
and queues a `collection` event for **each** member, including the addressed block.
Those events change only the active bit and never delegate again. This follows
`DoorUnit.activate` and prevents invented recursive signal propagation. An input
with the same value still updates the collection, which matters when initial
member states disagree. The fan-out budget is reserved before any state mutation.

Native collection iteration is not qualified: the workbench visits connected
members in deterministic breadth-first order. Door/forcefield controller edges
are rejected as `E_OUTPUT_CONTROLLER`. No collision, animation, ship occupancy,
docking state or other physical behavior is inferred from their electrical state.

## Cycle analysis and bounded playback

`SimulationCycleAnalysis` examines a fresh initial runtime in a separate worker.
Each message processes at most 128 events, with default limits of 4,096 events
and 8,000,000 UTF-16 signature characters retained. Results are `running`, `cycle`,
`stable`, `blocked`, `fault` or `limit`. A budget limit is not proof of stability.

The equality key includes current block states and raw text, Display variables,
the deterministic random-generator state, rail contact position, exact pending
queue order/payload and relative deadlines, current delay/reset event tokens,
and the non-repeating-delay memory for every still-live root lineage. Absolute
timestamps and event identities are normalized; dead roots cannot be revived.
Trace history, breakpoints and resource counters are not part of the behavioral
period. Thus this proves repetition of the model with no new external inputs,
not an infinite native-game execution or absence of resource limits.

A circuit with no pending event is reported as waiting for input; its initial
gates are not automatically settled. The API can supply up to 128 explicit
`stimuli`: boolean or text with either an optional `at` tick (queued initially),
or `afterStep` (an exact dispatch boundary). These two time selectors cannot be
combined. An `afterStep` intervention dispatches immediately at the current tick,
before existing queued events; their FIFO order and causal identities remain
intact. A rail contact or several events sharing one tick therefore cannot shift
an intervention to a different cursor position. Pending dispatch-boundary inputs
are included in the cycle signature with relative step offsets, preventing an
early cycle proof before a planned input. An idle circuit cannot advance to an
unreachable future dispatch index and reports that it is waiting for input.

Browser analysis starts automatically after a 150 ms edit debounce and records
the forecast in chunks without Play. The UI stores one initial override per block:
a supported activation or Display text edit replaces that override and recalculates
**the entire signal, including the past**. All UI overrides use `afterStep: 0`.
The toggle chooses its requested ON/OFF value from the selected playback state;
buttons always request a press. Existing frames and the complete trace are replaced,
not retained as a historical prefix. The cursor keeps its previous index where
possible, moves at least past the initial override events, and is clamped to the
newly generated result. Gates remain computed and authoring data is never changed.
Reset and electrical edits clear overrides and cancel obsolete workers. Labels and
schematic placement retain the generated forecast. Arbitrary `afterStep` scheduling
remains a low-level simulation API capability; the workbench UI does not use it to
insert actions at the playback cursor.

For the supplied rail clock, the initial phase is **8 dispatched events**, followed
by a **56-event exact model cycle**. This is an untimed rail-contact preview, so
`periodTicks` is null and it does not validate a physical 10 Hz frequency. An
explicitly stimulated NOT/Delay feedback fixture has a six-event, 28-tick period.

When a cycle is proven, the cursor is bounded by startup plus one period. The worker
stops at that bound and Play only loops the retained frames. Previous/Next never
remove events or dispatch new simulation work. Recording continues independently
of playback until a terminal analysis result; only already-recorded positions can
be selected. The complete generated trace feeds the waveform, while a separate
cursor feeds its marker and the state overlays in schematic, layer and native 3D.
Snapshots retain short trace windows; the complete trace is stored once in the UI.
Automatic playback stops before checked breakpoints; explicit Step crosses one
recorded event. The CLI/session stepping protocol remains available: `next` with `respectBreakpoints:true` invokes the same
bounded breakpoint-aware execution path as `advance({maxEvents:1})`.

## Display source graph

For a supported signal block controlling a Display destination, there must be
exactly one source Display in its six immediately adjacent physical cells. The
signal-to-destination connection is explicit; source adjacency is derived.
The source is not required to have a control wire to the trigger.

The workbench refuses missing sources, more than one eligible source and a source
that is also its own destination. Native directional source-selection order and
self-mutating source data are deliberately not guessed. A Display-originating
control edge is invalid for this simulator. Dashed UI overlays show the derived
source-to-trigger dependency and are not serialized as native connections.

Source and target contents are read at execution time, not captured when a signal
is queued. Text writes are eligible according to the inspected incoming-signal
condition (inverted for NOT), followed by a real output-state change. A true
flip-flop input that turns an already-on flip-flop off does not automatically
perform a Display copy. Tests exercise this distinction.

**Only text effects are represented.** Native replacement also acts on physical
block data. Copying HP/active data, block replacement notifications, orientation
side effects and mod listeners are not implemented. Destination orientation in the
authoring document is never altered by running a scenario.

### Text operations

| Source raw text | Result in this subset |
|---|---|
| No source text record | Literal `[no data]` |
| Plain text, including empty string | Copy verbatim |
| `[ADD]suffix` | Append suffix to current target, treating an absent target as empty |
| `[DEL]count` | Remove UTF-16 code units using Java-style integer/substring bounds |
| `[REPLACEFIRST]pattern[WITH]replacement` | Replace first match, **literal subset only** |
| `[REPLACEALL]pattern[WITH]replacement` | Replace all non-overlapping matches, **literal subset only** |
| `[=]expression` | Bounded source-grammar arithmetic with `x` and entity-scoped Display variables |
| `[set:name=value]`, `[unset:name]` in resulting text | Update entity-scoped simulation variables while retaining the tags in the text |

Prefixes are case-insensitive and must start at the beginning of the source.
Leading whitespace does not turn plain text into a command. Java-style trim strips
only UTF-16 units at or below U+0020; it does not use JavaScript's wider Unicode trim.
Replacement parsing drops trailing empty tokens like Java `split`, takes the first
two remaining parts, and ignores additional parts. A missing replacement retains
the old text and emits `W_DISPLAY_SYNTAX`.

For `[DEL]`, ASCII decimal digits, signs, signed-32-bit range and signed subtraction
are modeled. Non-ASCII decimal digit operands stop with `E_UNSUPPORTED` rather than
pretend they are invalid in Java. Counts apply to UTF-16 units, so a deletion can
leave an isolated surrogate. Stored text is not normalized. Invalid syntax/bounds
retain the previous text and produce a diagnostic, subject to safety budgets.

Literal replacement excludes empty patterns, regex metacharacters, surrogate code
units in patterns, and `$` or backslash in the replacement. Full Java regex,
capture expansion and supplementary-character matching need their own validated
engine. Replacement expansion is counted before allocating the result.

Arithmetic supports the native parser's operators, constants and functions with
its length/depth limits. Numeric formatting uses JavaScript's finite-double string
representation, so extreme numbers may format differently from Java. Variable
state resets with the simulation and appears in snapshots. No `eval`, function constructor, user-pattern backtracking regex
or invented telemetry is used. The whole triggering event is validated before
committing its signal state or Display writes. A fault requires reset.

The atomic fail-closed policy is a workbench safety rule, not a claim to replicate
all native error recovery or partial-update ordering.

### Stored, current and rendered text

- `LogicDocument.initialText(id)`: persisted source text.
- `LogicSimulator.state(id).text`: transient current raw text.
- Rendered glyphs, style sections and dynamic ship substitutions: not implemented
  here; they belong to the StarMade-3D adapter and a later explicit environment model.

The inspector therefore says **raw text**, not native Display preview. Runtime
trace export is separate from project/template export. There is no automatic
"commit simulation to design" operation.

## Public API

Import from `src/index.js`; public structures have English JSDoc type definitions.

| API | Contract |
|---|---|
| `analyzeCircuit(document)` | Return diagnostics, derived Display links, rail topology and `canSimulate` without mutation |
| `analyzeRailTopology(document)` | Derive oriented rail links, cycles and initial speed controller connections |
| `simulationFingerprint(document)` | Equality token excluding label/layout/name changes; not a security hash |
| `new LogicSimulator(document, options)` | Copy initial runtime state; compile supported topology |
| `send(id, active, at = time)` | Queue an explicit boolean testbench stimulus; return causal ID |
| `setText(id, text, at = time)` | Queue a raw Display fixture edit, including `null`; no command execution yet |
| `intervene({blockId, active or text})` | Dispatch an explicit input at the current event boundary without reordering pending events |
| `step()` | Dispatch one event, bypassing breakpoints; return a detached trace or null |
| `advance({maxEvents, until})` | Dispatch a bounded slice; `until` is inclusive; return stop reason |
| `setBreakpoints(ids)` | Replace the breakpoint set atomically |
| `state(id)` | Detached current `{active, text}` |
| `snapshot(traceCount)` | JSON-safe states, diagnostics, budget metadata and latest retained records |
| `trace()` | All retained causal records, not only the UI's preview |
| `reset()` | Restore initial states, clock, queues and trace; retain breakpoint IDs |
| `readScenario(json)` | Validate the bounded scenario schema |
| `runScenario(document, scenario, options)` | Fresh runtime, assertions, every-event invariants and result |
| `SimulationSession.handle(command)` | Serializable worker protocol, at most 128 events per `batch`; automatic `next` respects breakpoints |
| `cycleSignature()` | Future-behavior equality key for one fixed simulator configuration; not a public UI snapshot or cryptographic hash |
| `new SimulationCycleAnalysis(document, options)` | Fresh bounded periodicity search, optional explicit stimuli |
| `SimulationCycleAnalysis.advance()` / `.report()` | At most 128 events per slice / detached analysis status |

Stop reasons are `idle`, `budget`, `time`, `breakpoint`, `fault`, and `blocked`.
A slice budget is a yield, not success. `pause` is a UI playback state and does not
remove pending circuit events. Queued work can be inspected afterward with Step.

## Scenario schema

Scenarios use `format: "starmade-logic-scenario"`, `schemaVersion: 2`,
`timeUnit: "server-tick"`, a name, `until`, `stimuli`, `assertions`, and `invariants`. At least one assertion or invariant
is required. All block references must exist, timestamps must be nonnegative safe
integers within the horizon, and check IDs must be unique.

A stimulus has `at`, `blockId`, and **exactly one** of `active` or `text`. An
assertion has `id`, `at`, `blockId`, and one or both expected fields. Assertions are
observed after all events up to their inclusive deadline have been dispatched.

The first invariant is `not-both-active`, with exactly two distinct block IDs. It
is checked against the initial state and after **every processed event**, not just
after a whole timestamp settles. A transient violation therefore remains a
failure even when all timestamped assertions and the final state pass. The first
violating event is retained. This models workbench event transients, not measured
physical pulse widths or guaranteed in-game glitches.

`pass` means the declared checks passed within the horizon. `fail` records an
observed assertion/invariant failure. `blocked` means complete execution was not
available; unexecuted assertions and unproven invariants are not marked as passes.
An already observed failed invariant remains visible if a later fault blocks the
rest of the scenario. The overall result is then `blocked` with that evidence.

CLI JSON output includes the complete retained trace and the dropped-record count
in `final`. Exit codes: 0 / 1 / 2 respectively. Invalid arguments or references
also return 2. Choose an output file distinct from the input files.

## Workbench budgets, not game defaults

| Limit | Default / fixed bound |
|---|---:|
| Simulation topology | 5,000 blocks / 25,000 edges |
| Pending events | 20,000 |
| Attempted events before terminal budget fault | 100,000; the fault attempt is also counted |
| Retained trace entries | 2,000 |
| Retained trace JSON size | 1,000,000 UTF-16 units |
| Aggregate current raw text | 2,000,000 UTF-16 units |
| Aggregate queued text-stimulus payload | Same text budget, accounted separately |
| One Display result | 65,535 UTF-16 units / 10,000 LF-separated lines |
| Worker dispatch batch | 128 events |
| Cycle analysis | 4,096 events / 8,000,000 retained signature characters |
| UI trace list | Latest 30 retained records |
| Scenario input | 2 MiB UTF-8; 10,000 stimuli, 10,000 assertions, 1,000 invariants |

Options permit bounded adjustments to pending/event/trace/text budgets through the
JS API. The browser uses defaults. Server Display character/line limits and native
`StringTools.limit` behavior are **not inferred**. Exceeding a safety limit faults
before event mutation instead of truncating data as if native parity were known.

Aggregate initial text accounting conservatively includes retained orphan text.
Trace records are omitted when too large or when older entries are evicted. Every
omission increments `droppedTrace`; exports must not be treated as complete logs
when this count is nonzero. Event IDs may contain gaps. Budgets limit resource
consumption but do not constitute large-circuit performance qualification.

## Execution and UI boundary

The browser runs the simulator in a module worker. One request is outstanding at
a time. Responses echo a document/session epoch and request ID; obsolete results
are discarded after reset or topology changes. Automatic batches yield to the host.
No worker writes files or mutates the UI's document. The Node worker-thread harness
executes the same worker entry with adapted message plumbing, but does not replace
a real browser test of worker startup, DOM, rendering or content security policy.
