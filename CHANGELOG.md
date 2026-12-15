# 2.0.0 — Node.js 24 and updated StarMade SDKs

- **Breaking change** — The local server, builds and CI now require Node.js 24 or later. The portable HTML still runs directly in a browser.
- Update the packaged SDKs to StarMade-Decoder 2.5.2 and StarMade-3D 1.4.2.
- Rebuild the native and offline editions with the updated SDKs.

# 1.0.0 — First public release

- Edit circuits in schematic, layer, signal and native 3D views with shared playback.
- Import and export SMTPL, run scenarios and produce layered PDF plans with project recovery.
- Distribute the editor as a standalone HTML file and as Node.js packages for npm and GitHub Packages.
- Update fflate to 0.8.4 in the browser builds and update the test dependency ws.
- Verify both package installations and enforce the per-file coverage gate in GitHub Actions.

# 0.1.0-alpha.92 — Technical messages

- Add 131 catalogue entries covering diagnostics, simulation, placement, 3D assets, imports and scenario validation.
- Translate terminal tooltips and expanded diagnostics. Preserve references, numeric limits, filenames and original data in exported JSON.
- Check browser exception literals and diagnostic codes for missing translations in the automated test suite.

# 0.1.0-alpha.91 — Views, shortcuts and camera

- Localize the signal ruler, layer captions and their SVG downloads while preserving user labels and project data. Change the workspace language without resetting the filtered connection sheet.
- Keep translated hints when remapping shortcuts. The activation hint now explains that earlier steps are recalculated.
- Changing cube faces keeps the orbit centre, distance and orthographic zoom. The floor is hidden when viewing the circuit from underneath. Use Fit to frame the complete construction.

# 0.1.0-alpha.90 — Cable actions from the keyboard

- Press F4 to pick a cable. Left and right select its segment. Shift+F10 or the menu key opens that exact link, including colour, endpoints, insertion and disconnection. Escape returns to the current preview.
- Add a waypoint from the same menu. Use arrows to move it, Shift for grid steps, Enter to save and Escape to cancel.
- Switch languages without resetting the inspector’s connection search or paging. Playback hints, splitter names, installation status, cable actions and placement guidance follow the workspace language.

# 0.1.0-alpha.89 — Find, edit and diagnose in your language

- Search by localized component name or original game term. Closing a component card returns keyboard focus even when the game catalogue finishes loading in the background.
- Filter diagnostics in your language. Expand an entry for its original technical detail. Diagnostic codes and JSON remain stable.
- Keep an unfinished batch rename and its block filter when switching languages. Shortcut conflicts name the existing action in the current language.
- Terminal completions, diagnostic links and the expanded Display editor use translated descriptions. Command names and entered expressions remain unchanged.

# 0.1.0-alpha.88 — Six-language help

- F1 follows the workspace language by default. Choose a language in Help to keep it separate or choose Auto to follow the workspace again.
- Closing Previous schematic restores focus to the diagram when routing has finished.
- General commands show a short explanation above the active view guide.
- Search the translated steps, explanations and symbol descriptions in German, Spanish, Russian and Japanese as well as English and French.
- Use all ten practice circuits in each language. Examples keep the original game identifiers and terminal syntax.
- The signal guide explains automatic measurements and A/B intervals.

# 0.1.0-alpha.87 — Rectangular outlines

- Duplicate a block or a subcircuit around a perimeter, leaving the interior untouched. Undo removes the entire new perimeter.
- Identify an occupied destination by its project reference and X/Y/Z coordinates before committing a move or copy.
- Localize the transform dialog headings, summaries, preview counts and outline control in all six workspace languages.

# 0.1.0-alpha.86 — Automatic signal measurements

- Measure regular signals across the cycle boundary, even with one recorded rising edge.
- Keep manual A–B measurements and untimed rail steps distinct.
- Translate timing labels and scenario results without changing saved scenario data.

# 0.1.0-alpha.85 — Schematic navigation

- Pan from the grabbed point on the mini-map. Correct click coordinates when the map has empty margins.
- Restore cable isolation from bookmarks and history. Localize map, bookmark and port controls.
- Show a red warning with endpoint references for blocked schematic routes.

# 0.1.0-alpha.84 — Project variants and compact component grid

- Create named local variants in separate tabs and flush pending recovery when the page becomes hidden.
- Keep project actions and counts in the workspace language. Clear the previous comparison when filtering local copies.
- Browse small component icons in an adaptive grid with block IDs, favourites and details.

# 0.1.0-alpha.83 — Dialog access and command sizes

- Restore keyboard focus to the visible menu after closing a dialog.
- Translate dialog names, placement instructions, local copy guidance and shortcut help.
- Size header, pinned and ribbon icons independently of the text.

# 0.1.0-alpha.82 — Keyboard placement and cable editing

- Preview and place blocks with arrows, PageUp, PageDown, R and Enter in Native 3D.
- Press F4 in the diagram to review and edit individual cable segments with the keyboard.

# 0.1.0-alpha.81 — Keyboard editing

- Connect or disconnect from the focused block and preview the target. Restore keyboard focus when routing completes.
- Move the selected symbols or physical blocks with Ctrl+arrows. Adjust native height with Shift+PageUp or PageDown.

# 0.1.0-alpha.80 — Keyboard navigation

- Cycle visible workbench regions with F6 and Shift+F6. Focus menus with F10.
- Browse tabs, menus and rendered diagram blocks with the arrow keys. Return to the original port after closing its context menu.
- Show a keyboard focus outline and expose active tabs to assistive technology.

# 0.1.0-alpha.79 — Large network drawings

- Add the adaptive schematic to the indexed plan after the point-to-point sheets.
- Preserve the original paths, annotations and folded groups. Keep the option in local drawing templates.

# 0.1.0-alpha.78 — Direct vector PDF download

- Localize controls, tooltips, form labels and project sharing warnings in all six interface languages.
- Export A4 through A1 sheets with vector paths and embedded font subsets online or offline.
- Reopen the attached project even when it exceeds QR capacity. Keep the 300 dpi download as an alternative.

# 0.1.0-alpha.76 — Fold large circuits

- Shift, lock and constrain individual cables in Detailed schematic.
- Collapse nested groups in Detailed schematic. Edit external connections through their original component contacts.
- Preserve the fold state in SVG, restore nested groups and notes on expansion, and undo without changing native wiring.

# 0.1.0-alpha.75 — Notes on large circuits and stable wiring

- Create, edit, move, remove and export free and pinned notes in Detailed schematic.
- Preserve the target port during panel resizing and asynchronous routing.
- Keep wire previews transparent to pointer input when the server blocks inline styles.

# 0.1.0-alpha.74 — Signal exports

- Export all filtered digital lanes to a single SVG from any scroll position.
- Retain the current event range, cursors and differences. Repeated samples share a single graphical segment.

# 0.1.0-alpha.73 — Editing large schematics

- Drag one or more symbols in Detailed schematic with a lightweight preview.
- Arrange, align and lock symbols from Circuit without changing StarMade coordinates or wiring.

# 0.1.0-alpha.72 — Large circuit wiring sheets

- Print directed connections with endpoint symbols, coordinates and layer sheet references.
- Use the sheet index and direct page navigation to inspect large drawings on demand.

# 0.1.0-alpha.71 — Drawing templates

- Customize frame marks, weight, text branding, owner column and one extra field.
- Save named local templates across projects without copying approvals or revision numbers.

# 0.1.0-alpha.70 — Nested circuit groups

- Create nested groups with Ctrl+G, change their parent and reveal members in Placed.
- Keep group boundaries and native connections intact through folding, export and reuse.

# 0.1.0-alpha.69 — Schematic annotations

- Place a note on a sheet or attach a comment to a component from its context menu.
- Move and edit notes, undo changes and preserve annotations through project files and plan QR codes.

# 0.1.0-alpha.68 — Contextual tools and project revisions

- Show editing commands and status information relevant to the active view and selection.
- Distinguish the local recovery copy, unsaved edits and SMTPL generation in each tab.
- Compare saved and current drawings with synchronized scrolling and zoom.

# 0.1.0-alpha.67 — Physical layer plans and functional group symbols

- Include dimensioned layer grids by default, with Rail Basic travel and tile-specific sheet references.
- Inspect and connect exposed members directly on the folded schematic symbol.
- Keep the original internal wiring, positions and simulation on expansion.
- Move the entire group from its handle. Expand it to resize the full frame.

# 0.1.0-alpha.66 — Detailed view for large circuits

- Theme playback, progress and scroll controls across panels and dialogs, including Blink browsers.
- Open Detailed schematic above 300 links to inspect and connect actual symbol ports.
- Keep the order of existing rows and columns. Expand cable lanes around dense connections.
- Export the entire drawing or filter by the selected controller or target.

# 0.1.0-alpha.65 — Import and routing progress

- Cancel large project and template imports while reading or decoding.
- Inspect current symbols or review the previous schematic while routing.
- Stop and retry routing without undoing edits.

# 0.1.0-alpha.64 — Contextual manual

- Open help on a command or component with F1. See current shortcuts and block references.
- Explore eleven annotated screenshots online or offline.
- Search for alternate terms and read bilingual explanations for all 31 symbol families.

# 0.1.0-alpha.63 — Hands-on SMTPL exercises

- Start any of ten exercises from F1 → Exercises or download its starter file.
- Practise in a separate tab. Check wiring, signals, Display text and diagnostics in the live editor.
- Read steps and ticks next to the instructions. Rail contacts show steps only.

# 0.1.0-alpha.62 — Workspace languages

- Choose a workspace language in settings. The six choices match NPC Creator and Block Editor.
- Find commands by their translated or English name. Keep block labels, project names and display text intact.
- Some messages, descriptions and tools still use English. Help keeps its own language setting.

# 0.1.0-alpha.61 — Circuit checks

- Open Problems from the status bar and filter information, warnings and errors.
- Locate duplicate references, incompatible orientations and occupied cells.
- Check export compatibility against the actual SMTPL version.

# 0.1.0-alpha.60 — Native Display preview

- Follow Display references between sources, triggers and targets.
- Preview a trial write on a native StarMade panel before applying the source.

# 0.1.0-alpha.59 — Display source navigation

- Follow line numbers while scrolling and highlight matching delimiters.
- Select an underlined source range directly from its diagnostic.

# 0.1.0-alpha.58 — Inspector field comparison

- Search fields and restore individual changes from the last confirmed save.
- Preview movement, orientation, activation and locks before batch edits.

# 0.1.0-alpha.57 — Continuous signal scrolling

- Scroll through long signal lists while keeping the time ruler in view.
- Use Ctrl+wheel for zoom and the arrows for jumps of 24 tracks.

# 0.1.0-alpha.56 — Accessible signal colours

- Choose an alternative colour palette for the schematic, layers, signals and native outlines.
- Read activation from diamond fill and outgoing links from dashed selection frames.
- Keep the original cable colours in project files and drawings.

# 0.1.0-alpha.55 — Keyboard shortcuts

- Rebind editing, playback, navigation and native 3D commands in Workspace settings.
- Detect conflicts and retain local bindings across reloads.
- Use the active bindings in menus, shortcut help and command search.

# 0.1.0-alpha.54 — Drawing revisions and reports

- Add revision history to the project and print it as an appendix.
- Attach the generated simulation summary and completed scenario results.
- Suppress stale test results after electrical edits.

# 0.1.0-alpha.53 — Construction drawings

- Print A1 and A2 sheets, export the active sheet as SVG and switch schematic colours.
- Add dimensioned layer plans, an isometric overview and the project symbol key.
- Find each connection endpoint by its layer sheet number.

# 0.1.0-alpha.52 — Schematic frames

- Move a subcircuit with its internal wiring and adjust all four margins.
- Use the keyboard or drag a handle. Home fits the frame to its members.

# 0.1.0-alpha.51 — Palette search and schematic grid

- Find components using live references, project labels or native categories.
- Remove individual search terms and inspect wiring examples in the palette.
- Configure the schematic drag step independently of temporary alignment guides.

# 0.1.0-alpha.50 — Reusable circuits

- Drag a template onto the placement map or nudge it by one cell with the arrow keys.
- Copy and paste selected blocks between project tabs with their internal links.
- Save and reuse named subcircuits from Project home.

# 0.1.0-alpha.49 — Project home

- View isometric previews and counts for the active project and local copies.
- Edit author, version and description in project settings.
- Filter by category or favourite and keep independent copies of recent files and recoveries.

# 0.1.0-alpha.48 — Physical views

- Show live translucent textures for the layers above and below the active plane.
- Isolate Logic components in Native 3D and combine the filter with section cuts and ghost outlines.

# 0.1.0-alpha.47 — Signal lanes and conditional breakpoints

- Filter by selection and drag lane labels to reorder the visible signals.
- Read nominal frequency alongside the period and duty cycle between A and B.
- Stop on an ON or OFF result, including repeated writes of the same value.

# 0.1.0-alpha.46 — NPC Creator colours and VectorCraft icons

- Apply the NPC Creator dark theme across views, menus and panels.
- Replace pictographic text controls with consistent, scalable SVG icons.
- Preserve wire colours, simulation state highlights and white print backgrounds.

# 0.1.0-alpha.45 — Reopen vector drawings

- Keep the title block QR clickable on each sheet printed from Chromium.
- Reopen printed PDFs with intact Logic link annotations through File → Open Logic PDF.

# 0.1.0-alpha.44 — Native playback

- Navigate ribbon tabs with arrows, Home and End. Use Ctrl+K or Cmd+K to find a block.
- Share identical cube geometry and reuse previously visited states during playback.
- Keep selection outlines in place when only the simulation cursor changes.

# 0.1.0-alpha.43 — Layer and signal navigation

- Explore large physical planes using a cancellable renderer and cached block faces.
- Navigate all matching digital lanes in pages of 24 and restore the page with each tab.

# 0.1.0-alpha.42 — Continuous network

- Explore large circuits with a continuous schematic, locator map and editable connections.
- Follow directional links across the network and export the entire filtered SVG.
- Cache layout and cancel outdated batches when moving the viewport.

# 0.1.0-alpha.41 — Large circuits

- Browse indexed connection sheets, follow inputs or outputs and save the current sheet as SVG.
- Reach blocks beyond the first 500 matches and keep at most 60 placed buttons mounted.

# 0.1.0-alpha.40 — Project QR and workbench manual

- Open an editable drawing by clicking or scanning its title-block QR.
- Import the complete project from a downloaded Logic PDF in a separate tab.
- Browse illustrated guides, symbols, wiring conventions and troubleshooting with F1.
- Add the Logic favicon to both editions.

# 0.1.0-alpha.39 — Drawing sheets

- Preview A4/A3 sheets, set title fields and save local defaults.
- Download a 300 dpi PDF or print the vector artwork with numbered schedules.
- Share the new Logic cube and wordmark between the editor and paper output.

# 0.1.0-alpha.38 — Problems

- Review structure, simulation, Display syntax and visible routing findings.
- Filter by source, level or text, then export all matches to JSON.
- Locate affected blocks and connections with F8 and Shift+F8.

# 0.1.0-alpha.37 — Repeated circuits and Display terminal

- Align repeated signal paths in separate rows with local feedback loops.
- Select and export each detected branch from Placed → Repeated circuits.

- Expand a Display source with snippets, completion and literal find/replace.
- Try a single write using a resolved target or sample text and variables.
- Keep test values local and apply the source as one undoable edit.

# 0.1.0-alpha.36 — selection inspector

- Apply names, locks, supported initial states and physical edits in one undo.
- Restrict layer operations to visible members when switching from 3D.
- Search all connection targets, page through links and focus their endpoints.

# 0.1.0-alpha.35 — signal trace review

- Follow recorded causes and inspect branching effects in Signals.
- Compare a local trace or scenario result against the current recording.
- Jump from a difference to its step without rewriting playback history.

# 0.1.0-alpha.34 — project home and revision comparison

- Search and filter local drafts, recent files and snapshots.
- Open a saved copy or example in its own tab.
- Review field changes, locate affected blocks and compare directed links.

# 0.1.0-alpha.33 — circuit groups

- Create named, annotated frames and navigate their members in Placed.
- Fold a circuit to its boundary blocks while preserving native connections.
- Export a reusable group and insert another project as an independent copy.

# 0.1.0-alpha.32 — cross-references and inline insertion

- Replace a long cable with paired, navigable references on the sheet.
- Preview a component between two blocks, then apply or cancel the change.
- Preserve the original native link for references and restore it on undo.

# 0.1.0-alpha.31 — cable routing

- Keep clear routes steady during local edits and recompute crossing bridges.
- Move a cable segment with a live preview or lock a complete route.
- Recover a blocked path from its warning without disconnecting the circuit.

# 0.1.0-alpha.30 — schematic editing

- Arrange the diagram or a selection, lock symbols and snap to nearby axes.
- Pick cable colours, select both endpoints and route through ordered points.
- Keep cable styling and layout in project files across undo and duplication.

# 0.1.0-alpha.29 — viewport navigation

- Restore 3D cameras and sections across bookmarks, history and project tabs.
- Frame selected diagram elements together and preserve the perspective angle.
- Pause automatic signal scrolling while inspecting a waveform.

# 0.1.0-alpha.28 — selection transforms

- Drag selected blocks together in 3D with live bounds and collision checks.
- Rotate or mirror about a selected block and optionally translate the result.
- Keep block orientations, attached records and both sides of native links in sync.

# 0.1.0-alpha.27 — arrays and group editing

- Preview and apply linear or rectangular copies in one operation.
- Move the selected blocks by an exact offset with collision checks.
- Inspect neighbouring Y layers while editing the current X/Z plane.

# 0.1.0-alpha.26 — native 3D inspection

- Frame selected blocks and switch between perspective and six orthographic views.
- Inspect sections with optional ghost outlines and rail direction arrows.
- Read axis offsets and distance while moving a block.

# 0.1.0-alpha.25 — circuit tests

- Record manual inputs, schedule stimuli and check state or text at server ticks.
- Open, export and batch-run scenario files, or generate a truth table.

# 0.1.0-alpha.24 — signal instruments

- Pin, filter and reorder signal lanes. Jump to transitions and parent events.
- Measure intervals, periods and duty cycles. Set conditional breakpoints.
- Compare recordings, see startup and cycle boundaries, follow long traces.

# 0.1.0-alpha.23 — component palette

- Insert a template from its preview with collision checks and a single undo.
- Work on several circuits in tabs with independent histories and simulation inputs.
- Save favourite types and 3D brush shortcuts. Filter by recent use, project or placement.
- Search common French and English terms and exact #IDs. Choose list, compact or grid.

# 0.1.0-alpha.22 — local projects

- Add recovery copies, snapshots, recent projects and revision comparisons.
- Preview a template before opening it. Choose a project filename with Save as.

# 0.1.0-alpha.21 — diagram navigation

- Add interactive schematic overview, cable visibility modes and directional window selection.
- Align or distribute schematic symbols and preview dragged connections.
- Navigate between locations with session bookmarks and Alt+Left or Alt+Right.

# 0.1.0-alpha.20 — workspace and navigation

- Add command search, quick access, ribbon, layout presets and display preferences.
- Resize and snap dock panels. Find a block, focus it or navigate to another view.

# 0.1.0-alpha.19 — independent schematic connections

- Draw each controller-to-target link on its own lane, with one contact per side and bridges at crossings.
- Generate 31 schematic symbols using VectorCraft, distinguishing face markings from functional glyphs.

# 0.1.0-alpha.18 — editor and simulation performance

- Share immutable model reads, reuse placement and selection indexes, and avoid revalidating imported browser templates.
- Copy only the requested trace window. Move the playback cursor without reconstructing the signal lanes.
- Stop drawing settled static scenes and skip hidden native playback updates.

# 0.1.0-alpha.17 — routing and playback

- Skip distant cable segments during routing and bound dense search tables.
- Reuse the immutable scene during playback and update geometry only when activation changes.

# 0.1.0-alpha.16 — interactive performance

- Index nearby routing segments and reuse a completed routing worker across edits.
- Load atlas layers, normals and overlays in parallel with StarMade-3D 1.4.0.

# 0.1.0-alpha.15 — StarMade SDK update

- Update the packaged server and browser Decoder to 2.5.0 and the renderer to StarMade-3D 1.4.0.

# 0.1.0-alpha.14 — directed native schematic relationships

- Represent controller → target relationships with individual direction arrows; remove electrical junction dots that imply bidirectional connectivity between sibling targets.
- Place each arrow on an independent stretch before a shared input tail when possible. Keep one unlimited logical input/output contact per symbol and preserve recorded reciprocal relationships.
- Follow one native relationship on hover, including its arrow. Selection, source colours, native cables and simulation data remain unchanged.

# 0.1.0-alpha.13 — component selection without changing cables

- Keep all native cables visible under the standard StarMade drawing rules, independent of component selection. Restore normal schematic cable widths and opacity.
- Highlight only selected components and their direct output destinations; preserve reciprocal connections and input cables. Applies to every component type and multiple selections.

# 0.1.0-alpha.12 — visible outputs for every selected component

- Highlight selected components and their direct outgoing targets in Schematic and Layer, with outgoing cables emphasized independently of signal state.
- Selected native outputs include rail/Display links normally hidden by game drawing flags.
- In native 3D, selection displays only the selected components’ outgoing connection tubes. Clearing selection restores the circuit overview. The rule applies to every block type, including gates, delays and rails.

# 0.1.0-alpha.11 — outgoing connections first

- Show the blocks controlled by the selected component first in Connections. Keep incoming links in a separate collapsed “Controlled by” section, with accurate references and disconnection actions. Preserve the circuit and simulation direction.

# 0.1.0-alpha.10 — contextual editing and complete signal recalculation

- Recalculate the entire signal, past and future, after an activation or Display text input. Replace each block override; retain and clamp the playback cursor.
- Simplify menus and inspector: Save under File, contextual Signal/Connections/Position/Terminal tabs, direct reference rename, immutable block types, display-only text controls.
- Group selection actions in Components; integrate event details in Signals; use Mnemos colours for dropdowns.
- Native build lighting, hold-drag X/Z movement and Shift for Y, collision previews and undo; highlight selected controllers and direct children using StarMade colours in Layer and 3D.
- Remove project grid dimensions. Editing expands beyond the imported envelope, including negative coordinates, within the native signed 16-bit coordinate format. Export preserves coordinates and metadata.

# 0.1.0-alpha.9 — automatic, finite signal recording

- Generate the signal during editing, in bounded worker chunks, without Play.
- Stop generation on a proven full-state cycle; replay the recorded cycle with a shared cursor instead of extending the signal.
- Keep the generated waveform and SVG export independent of playback position; draw a playback cursor.
- Recalculate the full forecast after a switch input or terminal text change, cancelling stale worker results.
- Restrict direct state controls to supported activation modules, doors/forcefields and momentary buttons. Preserve computed gate states on property submission.
- Bound recording memory: retain the complete event trace once and short trace windows per playback frame.

# 0.1.0-alpha.8 — schematic routing, workspace and bounded simulation playback

- Exact-contact geometric routing, separated lanes, real junctions, deterministic bridge ownership, explicit blocked-route diagnostics and a bounded geometry cache.
- One logical input/output contact per symbol; all incoming connections end at that one contact without an external collector or a fixed pin capacity.
- Softer Mnemos palette, LOGIC branding, application menus, movable/resizable/dockable panels, persisted workspace and a compact playback bar.
- Contextual inspectors: schematic hides physical coordinates, layers edit X/Z with Y fixed to the chosen slice, native 3D edits all axes. Display terminals gain source-backed syntax recognition and keyboard completion.
- Shared shortcut/context-menu commands, focus handling and a larger native viewport.
- Play/replay breakpoints, complete-state cycle detection, bounded looping without deleting history; default clock: 8 startup events + 56-event period.
- Electrical door/force-field collections for 40 native variants; simulation model v4. Rail physics and environmental/wireless behavior remain outside the electrical model.
- Restored standalone npm installs: esbuild and TypeScript are registry-pinned instead of linked to adjacent project workspaces.
- Per-file coverage remains a blocking 100% line and branch requirement; release evidence includes unit, integration and Chromium acceptance.

# 0.1.0-alpha.7 — direct 3D construction and game inventory palette

- Replaced the tool and brush dropdowns with direct-action buttons and a searchable
  Components palette. A native inventory picture selects a brush without editing
  the project; left-click commits placement and keeps the brush active.
- Resolved game `icon` indices independently from face textures and schematic SVGs;
  loaded optional build-icons sprite sheets from the user-selected installation.
  Placed components, palette and native inspector now show game inventory pictures.
- Added direct right-click deletion of the pointed block, without prior selection;
  right drag still orbits. Middle-click samples native type/orientation, while
  middle drag pans. R/Shift+R rotates the brush, Esc cancels, Ctrl+Z undoes.
- Added release-only, drag-thresholded and epoch-bound gestures. Out-and-back drags,
  pointer cancellation, wheel navigation and focus loss cannot become destructive
  clicks. Right-click cancels pending Connect/Disconnect rather than deleting.
- Refreshed the native preview after brush rotation, camera damping and model or
  runtime updates without requiring a further pointer move. Refreshed native
  inspector pictures as soon as the installed catalogue is available.
- Preserved immutable source values, atomic history, multi-selection, 2D smooth
  SVGs, digital waveforms, actual Decoder SMTPL and construction dossier output.
- Added explicit optional native icon routes, sprite bounds/security tests, pointer
  gesture tests and real-browser palette/mouse regression coverage.
- No Symbols editor or editable game/icon definitions; no game textures or fonts
  are bundled. Native-game simulation parity remains a separate qualification.

# 0.1.0-alpha.6 — native construction and manufacturing output

- Added native raycast construction tools: place, erase, connect and disconnect.
- Placement previews use the actual StarMade-3D geometry/material pipeline; no
  authoring writes occur during hover. Axis-face and empty-volume Y-plane placement
  validate volume limits, occupied cells and preserved metadata reservations.
- Added shared Ctrl/Shift multi-selection, connected-circuit selection including
  resolved Display source adjacency, group schematic dragging and physical nudges.
- Added atomic subcircuit duplication with fresh identities, internal links and
  initial text/inventory/production metadata; boundary links are counted and omitted
  from the copy. Full operations are single undo/redo steps.
- Added explicit project naming/volume resizing, rejecting clipped constructions.
- Native rendering now reuses unmodified meshes, Display panels and link geometry;
  recoverable model errors can be undone without reloading installation assets.
- Added a self-contained, printable construction dossier: SHA-256 authoring identity,
  materials, schematic, occupied layers, placement/connections, exact initial text,
  metadata, diagnostics and an explicitly unexecuted commissioning checklist.
- Added a bounded portable SHA-256 implementation, independently checked against
  Node/Python hashes, so dossier exports do not require secure-origin WebCrypto.
- Expanded actual native-browser authoring regression and printable PDF checks.
- Kept fixed game SVG symbols and the digital Signals waveforms. No Symbols tab.
- Does not add full game-qualified simulation, detailed LOD models, native batch
  rotation, cross-entity wireless scheduling or a complete V1 acceptance claim.

# 0.1.0-alpha.5 — workbench corrections and actual native rendering

- Removed the user-facing Symbols gallery; block identity still selects fixed internal SVGs.
- Restored the original stepped digital Signals presentation instead of colored state cells.
- Integrated real StarMade-3D geometry/materials, native atlas/normal textures and Display panels.
- Added source-derived straight octagonal native connection drawing, camera controls, raycast selection and PNG capture.
- Added local folder selection to the standalone HTML; game data is read locally and never uploaded.
- Packaged actual Decoder 2.0.2 for browser/Node SMTPL exchange with no SDK-install prerequisite.
- Added read-only local-server asset routes and explicit incomplete-resource errors.
- Fixed file opening retaining the previous simulator epoch for identical circuit content.
- Added native renderer, waveform, resource-host and real binary integration regressions.
- No native-game completeness or pixel-parity certificate is claimed.

# 0.1.0-alpha.4 — 2026-09-23

- Integrated the user's smooth SVG paths into the real 2D workbench and exports.
- Deduplicated 26 state variants into 16 master geometries without redrawing.
- Added installation-backed type/texture binding and corrected prior inverted
  ON/OFF icon color assignment; missing Display texture 377 stays explicit.
- Added a visual block palette, synchronized inspector tabs, physical layer plans,
  chronological event timeline, symbol gallery, zoom/pan and collapsible panels.
- Added a standalone offline build of the real application and dedicated worker.
- Added dispatchIndex and snapshot omission metadata for honest timeline reconstruction.
- Fixed stale selection refresh after undoing the creation of a selected block.
- Tested actual offline Chromium interactions and captured screenshots.
- Native 3D and actual SDK/game interoperability remain separate, unqualified lots.

# Changelog

## 0.1.0-alpha.2 — 2026-09-23

Added an isolated, deterministic ideal-event simulator for activation 405, AND/OR,
NOT, flip-flop and a bounded coalescing delay. Added source-derived Display source
adjacency, copy, ADD, DEL and literal replacement operations. Unsupported connected
blocks, external endpoints, ambiguous sources, general Java regex and arithmetic /
custom variable effects fail explicitly rather than silently approximating the game.

Added causal traces with stable event identities, breakpoints, transactional Display
writes, pending/runtime/trace memory budgets, execution limits and reset isolation.
Added browser module-worker controls, raw runtime inspection, transient state and
spatial overlays. The real worker entry is exercised in a separate Node thread;
this does not replace browser DOM or rendering qualification.

Added a strict scenario format, a headless runner and CLI exit codes 0/1/2. Invariants
are checked after every event, including intra-timestamp transients. Added a positive
nine-assertion Display/delay demo and a deliberately failing overlap demonstration.
Updated documentation and qualification evidence while preserving alpha.1 project
schema compatibility and all previous authoring features.

No SDK or native game source is modified. Native 3D rendering and real game parity
remain outside this delivery's completed work. SDK installation and browser visual
qualification are still explicitly blocked in the delivery environment.

## 0.1.0-alpha.1 — 2026-09-23

First authoring foundation source delivery.

Added an immutable shared document, stable record identities, atomic coordinate
remapping, cascading deletion, undo/redo, explicit savepoints and detached runtime
state. Added complete current-field SMTPL object conversion through the Decoder
port, native-target export guards, strict project persistence, SVG/CSV construction
exports, a generic 2D workbench and a loopback-only HTTP host.

Pinned Decoder 2.0.1 and StarMade-3D 1.0.2. Prepared an isolated SDK setup script and
an optional real-SDK integration campaign. Added local model, adapter, export and
HTTP tests, including chunked-upload overflow handling.

Native simulation, full 3D rendering, catalogue-aware legality and complete game
interop qualification are not included in this release.
