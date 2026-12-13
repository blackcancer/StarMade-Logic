# Workspace controls

Implemented in the candidate of 7 October 2026.

- The LOGIC / STARMADE WORKBENCH identity uses the requested Mnemos palette: ground `#181b20`, surface `#202329`, lines `#30353e`, text `#d9dfe7`, muted text `#929daa`, accent `#86acd1`. Signal green, selection amber and diagnostic colours retain separate meanings.
- Components and Inspector can be hidden using their header, restored individually from View, or floated using ↗. A floating panel can be dragged by its heading, resized at its bottom corner, and docked with ↙ or by double-clicking the heading.
- Layout position, size and visibility are saved separately in browser storage (`sml.workspace.v1`). Project files contain no workspace preferences. Invalid or unavailable storage does not prevent editing; View → Restore default layout recovers the standard workspace. Floating panels are constrained to the viewport after resizing.
- File and Edit menus invoke the same controls as keyboard commands. Their disabled states follow the source actions. Menu commands display their shortcuts. Tab leaving a menu dismisses it without stealing focus.
- Space toggles playback and Left/Right move the playback cursor from the work area in every view. Inputs, buttons, links, summaries and interactive schematic symbols retain their own keyboard behaviour. Ctrl/Cmd+S saves, Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y redoes, Ctrl/Cmd+D duplicates, and Delete deletes the selection.
- Selection actions occupy a Components tab. The icon playback bar includes Previous, Play/Pause, Next and Reset. Detailed events live in a collapsed section of Signals; there is no separate Simulation menu or Diagnostics panel.
- The simulation bar remains below the scene. Camera controls share the canvas action row to preserve scene height.

## Verification

Unit/DOM regressions cover shared commands and availability, menu focus transitions, global playback keys without stealing control activation, layout persistence and recovery, pointer movement and resize, viewport clamping and inaccessible browser storage. The project coverage gate includes both new UI modules automatically. Browser acceptance additionally exercises the real rendered layout, native 3D, hide/reopen/float/dock and reload, at desktop and smaller viewport sizes.

This iteration provides two fixed docking homes (library left, inspector right). Arbitrary dock groups, tabbing floating panels together, and PDF/title-block editing are not implemented.

## Accepted visual direction

The final revision follows the supplied workbench image: a title bar with centred project name; Save is in File, a thin application menu, open tab styling, and a circular 38 px Play/Pause control with SVG glyphs. Previous/Next, camera framing, panel visibility, undo/redo, add/delete and panel headings also use vector icons with accessible names and tooltips.

The inspector starts with a directly editable reference (F2 focuses it). Signal and Connections are always available; Position appears in Layer/3D, and Terminal only for Display modules. Block type is read-only. Current activation can be toggled only where supported. Display text and variables appear only for Display modules. The component catalogue reserves a scrollbar gutter with a contrasting thumb.

## Editing contexts

Schematic and Signals omit physical coordinates, orientation and physical nudges. Their property submissions preserve those hidden values. Layer retains StarMade’s **X/Z plane with Y as the selected layer**: X and Z are editable, Y is read-only, additions use the displayed Y, changing the layer removes off-plane selections, and selecting a component in another layer follows that component without moving it. Native 3D allows all three coordinates. Duplication offsets and movement commands enforce the same rules.

Selecting a Display block (479) exposes a contextual Terminal tab in one action. The initial-text editor remains associated with the existing project form, so Apply text uses the same undo/save pipeline. The Signal tab’s Display text field uses the same syntax editor. Other block types omit Terminal. The editor receives transient Display variable names through a read-only callback.

## Automatic signals and contextual activation (alpha.9)

Signals are recorded during design. The waveform stays fixed while Play/Pause and
the Previous/Next buttons move its cursor. Toggling an activation module or a
supported door/forcefield regenerates the entire forecast, including the past; a button exposes Press and
returns through the native pulse/reset model. Gate outputs and unsupported
physical/environmental components have no direct state control, including in
forged property submissions. Imported gate initial states remain preserved.
The main Input control changes a transient input override; saving the project
continues to save the authored initial circuit. Reset clears input overrides.

## Connection direction (alpha.11)

Connections lists the selected block's outgoing controls first. Incoming links
are retained in a collapsed “Controlled by” section. Both use the actual logical
controller → target direction and editable references. Selection highlights only
direct outgoing targets in Layer and 3D. Circuit data and simulation direction
are preserved by this presentation change.

## Component selection (alpha.13)

Selecting any component marks it in amber and its direct outgoing destinations
in violet in Schematic, Layer and Native 3D. Multiple selections combine their
direct destinations; explicitly selected blocks keep the selection colour.

Selection never hides, fades, thickens or reverses cables. Both directions of
reciprocal connections remain visible under StarMade’s normal drawing rules.
Schematic network hover remains an independent action. Signal colours, saved
connections and playback are independent of the component selection.
