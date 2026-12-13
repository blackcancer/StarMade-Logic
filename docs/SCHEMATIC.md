# Electrical schematic view

The Schematic tab draws compact vector symbols with small references beside them. Input contacts sit on the left symbol edge; the output contact sits on the right. A larger invisible hit area makes each contact usable with a pointer or keyboard. Click an output and then an input to connect blocks; the connection can be undone.

Wires use orthogonal routes. Dots indicate connected branches. Jump arcs indicate wire crossings without a connection. The Layer and Native 3D views continue to use physical coordinates, while schematic layout changes only the drawing. Selecting a symbol opens its physical coordinates, initial state, and other details in the inspector. Signal playback colors the symbols from the current playback cursor, including the saved initial state.

Detailed routing is bounded to 300 connections. Larger imported projects display an explicit count summary in the Schematic tab; their project data, connections, simulation model, and other views are retained. This bound prevents the browser from freezing on the 1-bit-memory test circuit with 1,871 blocks and 7,753 connections. A navigable detailed view for circuits of that size remains future work.

Verification on 2026-09-27: 208 tests passed. The simulation and changed schematic rendering modules passed a blocking 100% line and branch coverage gate per file. Chromium acceptance passed for the default Rail clock, direct contact connection and undo, playback across Schematic/Layer/Native 3D, the native editor, and three imported Logic SMTPL fixtures.

## Routing and logical contacts — 2026-10-07

Each symbol exposes one logical input contact and one logical output contact. They do not represent a fixed capacity: all incoming links end at the same visible contact on the symbol, without a T-shaped collector or a bank of pins. Outgoing links can share trunks and explicit junctions; converging links can share their final tail only when they reach that same receiving contact. Controller identities remain distinct. Native directed links and their simulation semantics remain separate.

The router uses exact contact coordinates, obstacle clearance channels, geometric network schedules and bounded whole-network rerouting, bend/crossing costs and a bounded A* search. Controller IDs never decide layout order. Foreign overlapping segments and tightly spaced parallel routes are rejected. Actual branch points receive junction dots; one crossing network owns the bridge. Nearby bridge arcs are coalesced to avoid overlapping arches. All terminal escapes are reserved before routing.

A blocked contact produces an explicit warning marker instead of a line through another symbol. Moving the overlapping symbols allows routing to resume. Search remains bounded: a warning can also mean the available routing channels are exhausted, not that the native connection is invalid. The logical connection remains in the project and simulation.

Geometry-only results are cached (eight drawings, detached return values), so playback does not repeat pathfinding. The UI routes circuits of at least 12 blocks in a cancellable worker. On the 22-block / 25-link default clock, the current route has 108 bends and 51 bridge records (31 distinct physical crossings) versus the audited 222 and 66, with every link drawn. The short NOT10 → CLK2 and NOT11 → CLK3 feedback routes have no crossings. Shared physical crossings are charged once even when several logical links reuse the same trunk. An initial uncached route takes several seconds on this host; subsequent state changes reuse the geometry. These measurements describe this fixture, not a guarantee of minimal routing for every circuit.
