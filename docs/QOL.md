# Logic workspace delivery tracker

The numbers refer to the December 2026 QoL proposal. Verify each feature against
the running application, keyboard and pointer behaviour, offline build and
per-file gate before closing it. Earlier equivalents remain subject to review.

See [the full scope](QOL-SCOPE.md) for all 80 items and the six additional
sections. The release entries below record shipped behaviour.

## 0.1.0-alpha.92

- Technical errors in the inspector, scenario runner, simulation, import, native view, drawing dialogs and terminal use the active language. Expanded rail diagnostics identify the affected block. JSON reports retain the original messages and codes.
- The language suite checks literal browser exceptions and diagnostic identifiers against the six-language catalogue. Third-party failures without a known translation use a localized explanation. The original exception remains available for debugging.
- The browser recipe checks negative ticks and expanded rail warnings across the six languages on the server and in the standalone edition.

## 0.1.0-alpha.91

- The six languages cover the visible signal ruler, layer legends, camera controls, component and playback tips, trace comparison and group actions. Signal and layer SVG downloads use the active language. The simulation history, entered text and reference names remain unchanged.
- The cube keeps the orbit distance and scale across faces. The camera pivots around the active work area. Fit resets framing independently.
- See evidence/release-alpha91/scope.json for the numbered requests, original review notes and related suites. Historical checks retain their original release numbers. The index is a cross-reference, not a pass count.

## 0.1.0-alpha.90

- Items 43–48 and section 14. F4, then Shift+F10 or the menu key, opens the focused cable’s actions. Escape restores the preview, including an uncommitted displacement. Add waypoint starts at the selected segment’s midpoint. Arrows move it, Shift uses the configured step, Enter saves and Escape discards.
- Inspecting a digital connection in another language preserves the search, active page and expanded incoming list. Playback, native resource loading and workspace resizing have localized prompts.
- See evidence/release-alpha90 for server and standalone checks. The browser sends logical key Q with two physical key codes through Chromium’s input protocol. This exercises the mapping in the application. No physical keyboard certification is implied.

## 0.1.0-alpha.89

- Sections 10–12 and 14. The selection inspector retains draft fields across language changes. Terminal assistance, duplicate shortcut notices, palette details and diagnostic search follow the workspace language. Expand a diagnostic to see the original engine detail.
- Evidence in evidence/release-alpha89 covers a catalogue refresh with an open component card, six languages on Rail clock, a filtered batch rename, shortcut conflicts and terminal completion. Technical details and some dynamic messages remain in English.
- The Shift+F10 keyboard gap reported in this release is fixed in alpha.90.

## 0.1.0-alpha.88

- Help follows the interface by default. A manual language override persists on this device. Auto restores the link to the interface language.
- Six languages cover 11 illustrated guides, 10 native exercises, 7 legend entries, 31 symbols, 43 keyboard entries and 7 troubleshooting entries. Screenshots retain the captured interface. Their captions and zoom control follow Help.
- See evidence/release-alpha88 for the full manual and F1 checks on the server and offline. Eighteen general commands add a specific explanation above the guide for the active view.

## 0.1.0-alpha.87

- In Duplicate selection, set at least two extra copies per row and three rows to enable Outline only. Perpendicular steps produce a rectangle. Oblique steps follow the same array boundary.
- The preview reports occupied cells by project reference. The budget counts only copies actually created. Outline generation visits the perimeter directly.
- See evidence/release-alpha87 for checks in Chromium with the server and the offline edition. These cover the six languages, the A4 to A1 previews, batch editing, terminal expressions and physical editing.

## 0.1.0-alpha.86

- Selecting a digital lane now measures its repeating pattern automatically over the proven timed cycle. This works when the trace ends before the next rising edge. Flat lanes and untimed rail contacts have no inferred frequency. A and B temporarily override this reading.
- Translated signal phases, interval measurements, scenario actions and test outcomes preserve the serialized scenario format.
- See evidence/release-alpha86 for Chromium checks covering probes, waveform timing, breakpoints, recording, scenarios, truth tables, the native cube, filtering and transformations.

## 0.1.0-alpha.85

- Mini-map drag preserves the point grabbed inside the viewport. Click outside to recenter. The overview accounts for empty margins when the height is constrained.
- Bookmarks and navigation history remember cable visibility. The current mode, bookmark view, map instructions and schematic contact tooltips follow the workspace language.
- Blocked connections use red warnings with endpoint names. See evidence/release-alpha85 for Chromium checks covering navigation, editing, cable insertion and reusable groups.

## 0.1.0-alpha.84

- File → Save as → Create variant saves a named baseline in the local library and opens a separate editing tab. If storage is unavailable, the dialog remains open. Pending recovery writes flush when the browser tab becomes hidden.
- Project home localizes counts, actions and comparison summaries. Filtering clears the comparison. Focus follows classification and favourite changes.
- Compact mode uses a grid with block identifiers, favourite buttons and details. The two other layouts retain visible names.
- See evidence/release-alpha84/logic84.cjs and palette84.cjs. The workspace criteria and the verified project and palette interactions are detailed in QOL-SCOPE.md.

## 0.1.0-alpha.83

- The accessible names of eight dialogs follow the interface language. Duplicate, Project settings and Add a block now name the dialog from its visible heading. The annotation heading leaves the block reference intact. Added 23 translated strings in five languages.
- Seven keyboard paths in six languages exercise Save as, Project settings, Projects, Problems, Project home, Search commands and Workspace settings. Escape returns to the visible menu summary or launcher. See evidence/release-alpha83/logic83.cjs and test/language.test.js. The component picker sets its title when opened. Help has its own language setting. Check the other commands, including previous diagram and Display discard confirmation, independently.
- Independent icon sizing now applies to header, ribbon and pinned commands. See evidence/release-alpha83/workspace83.cjs for Chromium at 1440 × 940 and test/workspace-qol.test.js and test/context-ribbon.test.js for interaction checks.

## 0.1.0-alpha.82

- F4 starts on an outgoing cable of the focused block or cycles the visible cables. Arrow keys select and offset runs. Enter locks the route and Escape cancels.
- Keyboard placement in the native canvas shares the pointer preview, orientation and document validation. Enter commits only a valid preview.
- See test/native-runtime.test.js, test/incremental-routing.test.js and evidence/release-alpha82. Chromium checks cover routing online and offline. Placement was verified with served assets and separately with the local game resources selected in Chromium with the network disabled.

## 0.1.0-alpha.81

- C and Shift+C prefer the focused controller. Enter confirms the target, including in Placed. The schematic shows a temporary dashed preview and the status bar reports the two references.
- Keyboard moves share the document commands, locks, collision checks and undo history. Ctrl+arrows move selections, Shift+PageUp or PageDown changes native height.
- See test/keyboard-edit.test.js and evidence/release-alpha81. The browser test checks the directed edge and its removal, the SVG transform before and after undo, and movement in both physical views.

## 0.1.0-alpha.80

- F6 and Shift+F6 cycle workspace regions. F10 focuses the application menu or expanded 3D options. Explicit shortcut assignments have priority.
- Navigate menus and tabs with horizontal arrows. Vertical arrows, Home and End focus rendered blocks without selecting them. Escape from the context menu returns to its originating contact when still connected.
- Browser checks cover the six regions, a schematic input contact, an unchanged playback cursor and expanded 3D. See evidence/release-alpha80.

## 0.1.0-alpha.79

- The Network overview sheet uses the entire adaptive diagram and ignores temporary selection filters. The index and physical sheet references account for the extra page.
- Drawing templates remember whether to include it. For dense projects, read the routes at high zoom in the vector PDF and use the indexed wiring sheets for printed references.
- See test/paper-links.test.js for path comparisons and evidence/release-alpha79 for the 301-link browser exercise.

## 0.1.0-alpha.78

- Add 247 translation keys for controls, tooltips, drawing privacy and scenario status in French, German, Spanish, Russian and Japanese.
- Download vector PDF converts sheets one at a time in a worker. Close the dialog to cancel. A separate 300 dpi option remains available.
- Both downloads embed the complete project. The vector version includes a clickable QR on each sheet when the project fits.
- See evidence/release-alpha78 for browser and PDF checks.

## 0.1.0-alpha.76

- Right-click a cable in Detailed schematic to move a segment, lock the route or add a waypoint. A red exclamation mark identifies blocked routes. Use Automatic route to clear the constraint.
- In Detailed schematic, select a group in Placed and use Fold. Click the module title or press Enter to expand. Outer groups preserve the state of nested groups.
- Only native links crossing the module boundary retain contacts, one per block and direction. The network overview still shows the entire circuit. Detailed SVG includes the current fold state.
- Browser checks for this release cover nested folding, SVG, keyboard expansion, undo and JSON round-trip on the 301-link bus, offline and served. See evidence/release-alpha76.

## 0.1.0-alpha.75

- Detailed schematic supports free notes and notes attached to a symbol. Right-click the background or a symbol to create one, drag to move, click to edit, or press Delete on a focused note. Filtered SVG exports retain free notes and the notes of included symbols. The network overview stays uncluttered.
- Wiring defers resize and background routing results until the release target is identified. The preview starts at the output in SVG coordinates.

## 0.1.0-alpha.74

- Signals → SVG includes every digital lane matching the current search and filter, in custom order, independently of the 24 rows on screen. The current event page (up to 500 dispatches), cursor, comparison and markers share one axis. A single SVG can exceed 100 lanes. The renderer computes at most 100 lanes per batch.
- Constant levels and missing samples are drawn as continuous runs. A gap remains unknown until the next known value. Titles give the number of consecutive samples at each level.

## 0.1.0-alpha.73

- Above 300 links, open Detailed schematic to drag one or several symbols. The preview outlines the selection and sketches up to 160 adjacent links. Release to route all links again. The drawing reserves room for cables, so the final spacing can expand.
- Hold Alt for free movement, Escape to cancel or Ctrl+Z to undo. Use Circuit to arrange, align, distribute or lock positions. Only diagram coordinates change. The compact network remains a browsing view.

## 0.1.0-alpha.72

- Drawing sheets above 300 directed links or 5,000 blocks now start with an
  index and include point-to-point wiring sheets. Each row represents one
  stored controller → target link. Use its ID, endpoint symbols, references
  and X/Y/Z positions to distinguish repeated links or duplicate names.
  EXT marks an external endpoint. When layer plans are enabled, S points
  to the physical sheet containing the endpoint.
- The preview builds one page at a time. For six or more pages, enter a sheet
  number next to the arrows. Sheet SVG saves that page. PDF and browser print
  include all pages. A larger paper format fits more rows. Printing an entire
  large document still consumes memory. The directory and link rows do not
  reproduce global cable geometry, notes or group outlines. The fixed layout
  editor and standalone schematic SVG limits are unchanged.

## 0.1.0-alpha.71

- Drawing sheets → Frame & title block provides named templates on this device.
  Save under a new name to keep variants. Reusing the same name replaces that
  template. Selecting one applies its settings to all sheets in the preview.
  Save defaults chooses the initial settings when the dialog opens.
- Templates include the owner, author, paper, orientation, page options, line
  weight, marks, branding, owner column width and an optional label/value pair.
  They exclude project title, drawing number, revision, date, approval, checker,
  status and test reports. Changing templates leaves those fields alone.
- The standard layout remains the default. Centres only and Plain frame are
  custom presentation options. Reset frame and title block restores the marks,
  weight, logo, column and footer without clearing project fields. The 180 × 40 mm
  envelope, QR position and page numbering stay fixed. Template settings are
  local to the browser and are not part of project reconstruction.

## 0.1.0-alpha.70

- 54. Placed shows nested groups. Each component appears once within the tree,
  inside its closest group. Select a member to reveal the chain of folded
  parents in one undoable edit.
- Ctrl+G encloses whole groups and individual blocks. A selection strictly
  inside a group creates a child. Partial overlap with another branch is
  rejected. Edit a group to choose a new parent or Project root. If moving
  the branch would empty a parent, ungroup that parent first.
- Parent frames enclose their children's headers, margins and folded symbols.
  Folding a parent preserves the children's fold settings. The parent exposes
  only native links crossing its own boundary. Exporting a child drops
  ancestors and retains nested groups. Duplicate, paste, undo and deletion
  remap local parent indices. The optional parent field is project metadata
  and earlier versions may reject it. Adaptive view still shows the network
  without frames. See test/hierarchy.test.js.

## 0.1.0-alpha.69

- 53. In the classic schematic, right-click empty space and choose Add note,
  or right-click a component and choose Attach note. Drag to move. Click,
  right-click or focus and press Enter to edit. Delete removes a focused
  note. Undo restores it. Each note holds up to 512 characters.
- Pinned notes follow the block reference and sheet layout. Copying a block
  includes its comments. Removing it also removes its comments. Folding its
  group hides them until expansion. Free notes stay on the original sheet
  when extracting a selection.
- Notes are drawing metadata in project JSON, SVG, schematic sheets and
  the project QR when it fits. Native SMTPL files carry no sheet notes.
  Earlier builds can reject projects with the optional annotations field.
  Adaptive and network views do not place notes. Notes can be positioned
  manually over other drawing elements, so review their location before printing.

## 0.1.0-alpha.68

- Circuit adapts to the active editor. Select two symbols to align or three
  to distribute. Layers and Native 3D expose physical transforms. Signals
  offers probes and transitions. Context-specific pinned tools remain
  visible but unavailable outside their views.
- The status bar reports sheet counts, layer Y and occupancy, signal step
  and known game ticks, or selected block coordinates in 3D. Rail contact
  playback has no tick duration.
- The header tracks the local recovery copy separately from modifications
  and the last generated SMTPL in each open tab. Generating a template
  does not confirm a disk save. An edit makes the export stale until undo
  returns to that revision or another export succeeds.
- Project home → Compare → Compare schematics opens synchronized drawings
  of the saved and current revisions. Changes match stable project IDs,
  direction and multiplicity. For large graphs the comparison uses adaptive
  routing. It expands groups without editing the saved document.
- Tests cover keyboard focus, language, selection thresholds, asynchronous
  exports, quota failure, reversed edges and duplicate removal in
  context-ribbon.test.js, project-state.test.js and revision-graphics.test.js.

## 0.1.0-alpha.67

- New drawing defaults include the occupied X/Z layers. Split oversized
  layers into aligned sheets and skip blank tiles. Trace each native endpoint
  to its sheet from Connections. Rail Basic arrows use the same direction
  as the simulator. See test/layer-paper.test.js and the second page of
  evidence/release-alpha67/rail67.pdf.

- In Placed, open a group and choose Fold. A single functional symbol
  replaces its contents in the fixed-layout schematic. The heading opens it
  again with a click, Enter or Space. The move handle moves the whole group.
- Each exposed reference has one contact per direction used outside the
  group. A shared input or output keeps all native pairs. Select a reference
  for inspection or connect its ports as usual. Expand to edit internal links.
  A self-contained group has no external contact.
- Folding moves only the projected contacts. Original block positions,
  simulation identities and the editable group frame survive expansion.
  The adaptive view for very large circuits continues to show every member.
  See test/module-symbol.test.js and test/circuit-groups.test.js.

## 0.1.0-alpha.66

- Playback uses the active accent up to the current step. Scrollbar tracks and thumbs follow the theme in Chromium. Forced colours retain native controls.

- Above 300 links, open Schematic → Detailed schematic. The drawing keeps
  the order of the saved X and Y coordinates, with extra rows for coincident
  symbols. Lane spacing expands around busy ports. Coordinates in the
  project, locked paths and manual waypoints remain unchanged. The adaptive
  drawing computes its own paths and shows every native pair, including
  folded group members. Switch back to sheets by pressing the same button.
- Use Fit to locate blocks and F to read the selected symbol. Click an
  output and an input to connect, or tab to the ports and press Enter.
  Use All links before wiring to a target outside the current filter.
- Export detailed SVG writes all connections in the current filter, including
  those outside the viewport. The PDF overview and fixed-layout SVG exporter
  retain the 300-link budget. Manual segment editing and individual symbol
  dragging are limited to the fixed-layout editor.
- test/detail.test.js checks native identities, ordering, fan-out, coincident
  symbols, editing and undo. The browser checks the full SVG against Network.

## 0.1.0-alpha.65

- Open or preview a Logic JSON file or SMTPL. At 64 KiB and above a worker
  reads up to 512 KiB at a time and reports bytes before decoding. Cancel
  stops the worker even during SDK decoding. Starting another import replaces
  the pending one. Edits during loading invalidate the pending result.
- For detailed schematics from 12 to 5,000 blocks, the workbench draws the
  current symbols while the router works. The previous completed sheet is
  available separately for the same document history. Wires appear together
  after optimization. Stop and retry do not change the edit history.
- Above 5,000 blocks the progress strip avoids building a second SVG.
  More than 300 links still use Network and connection sheets.
- Verify with test/progress.test.js and the offline and HTTP browser runs.

## 0.1.0-alpha.64

- Press F1 while a command has focus. Menu proxies, pinned buttons, ribbon
  actions and highlighted search results share command IDs. The guide shows
  the current shortcut. Controls with no dedicated topic use the active view.
- Press F1 on a symbol, a placed block, a connected peer, a palette entry or
  a block search result. Logic opens its symbol family with the actual block
  ID and, for placed blocks, the editable reference. Blocks without a dedicated
  vector get a text entry. The 31 families have English and French explanations.
- Each of the eleven guides has a numbered screenshot. Click it or focus it
  and press Enter to inspect the full size image. Captions follow the help
  language. Screenshots show the English interface. Search also matches
  alternative terms such as *chronogramme*, *calques*, *inverter* and *timer*.
- Online, the browser loads individual images from web/manual when needed.
  The offline build embeds all eleven. Regenerate with Playwright, Chromium,
  an asset-enabled local instance and `node scripts/manual-captures.cjs URL`.
  Run `npm run build:offline` after regenerating. Set CHROME_BIN for a custom
  Chromium executable.

## 0.1.0-alpha.63

- Press F1 and choose Exercises. Search in English or French. Open one of ten
  native starter templates in a separate tab or download its SMTPL file.
  A guide opened over a modal dialog allows download only. Close the underlying
  dialog and reopen Help to launch the editor exercise.
- Follow the three instructions below the diagram. Check tests the current
  selection, wiring, terminal text, diagnosis or simulation result, depending
  on the exercise. The readout shows the playback position and tick count.
  Rail exercises use steps because rail contact timing is unknown.
- The switch, door and gate exercises teach propagation. Wire the delay,
  oscillator and flip-flop, then program a Display. The last three exercises
  cover door sequencing, the Arkahys rail clock and a missing input.
  The airlock demonstrates one electrical transition. It does not simulate
  atmospheric pressure, door movement or collision detection.
- The templates ship with both editions. Rebuild them with
  `node scripts/lesson-templates.mjs`, then rebuild the offline HTML.
  The lesson tests decode every download, compare the rail bytes with the
  original fixture and exercise all thirty checks with the real simulator.

## 0.1.0-alpha.62

- Open Workspace settings and select English, French, German, Spanish,
  Russian or Japanese. The workspace remembers the language on this device
  when browser storage is available. The project keeps its original data.
- Search for commands by English name or translated name. Pinned actions,
  main menus, tabs and playback controls follow the workspace language.
- This is a first pass. Some tooltips, messages, block descriptions, dialogs
  and diagnostics remain in English. Help has its own language selector.

## 0.1.0-alpha.61

- Open Problems from the status bar or Ctrl+Shift+M. Filter by Information,
  Warnings or Errors and by source. F8 and Shift+F8 locate matching records.
  Duplicate references select their owners. The JSON report includes all
  filtered rows, including those on other pages.
- Structure checks include isolated blocks, gates without an input, duplicate
  references or links, external endpoints and incompatible orientations.
  Adjacent Display sources count as participants. Orientation checks use the
  loaded catalogue or known offline styles. Unknown styles are left unchecked.
- A rejected move or placement into an occupied cell can be located before
  the next project render. The document model rejects overlapping blocks
  before committing. Invalid files still fail to open.
- Display syntax and unresolved routes use the source parser and current
  detailed schematic. Unsupported behaviour is informational. A separate
  simulation error may also explain why the circuit cannot run. A search
  that reaches its limit without proving a cycle is distinct from a stable
  circuit waiting for input.
- Export checks share the SMTPL writer's profile, version, block and modified
  UTF-8 limits. The export keeps the document's native version. No automatic
  conversion or metadata removal is attempted.
- See test/problems.test.js and test/adapter.test.js. The browser check
  uses problem61.json to verify filtering and navigation after a collision.

## 0.1.0-alpha.60

- Select a Display or its trigger. The inspector groups source, trigger and
  target references by trigger. Follow Source to open the corresponding
  terminal. Only resolved Display writes are shown. Physical adjacency
  does not add a cable to the project.
- Choose Expand and Preview 3D to inspect the result of a trial write. The
  SDK renders a still front view with native fonts, background and scanline
  shader. The target supplies the orientation. Custom tests use the source
  orientation. Changing a test input clears the previous image.
- The preview shares the native renderer. Offline, select the local StarMade
  folder in Native 3D first. No preview is substituted for missing assets.
- Tests cover six orientations, multiple writers, ambiguous adjacency,
  stale results, local assets, restoration of the viewport and unchanged
  project content. The browser check follows Status Display to Command
  Display and captures the calculated output in proof60.png.

## 0.1.0-alpha.59

- Display editors show line numbers and preserve one row per source line.
  Long lines scroll horizontally. Place the caret next to a command bracket
  or expression parenthesis to highlight its partner. Parentheses in plain
  text do not participate.
- Activate a diagnostic by click or keyboard to focus its source range.
  Positions use one-based line and column numbers in the textarea. Warning
  colours distinguish context and simulator limitations from syntax errors.
  Navigation does not rewrite the text or commit an edit.
- test/terminal-syntax.test.js and test/terminal-editor.test.js cover offsets,
  repeated variables, Unicode, incomplete commands, scrolling and selection.
  The browser check jumps to an invalid number at line 26, column 96.

## 0.1.0-alpha.58

- Expand Fields in the inspector to search the focused block by field name
  or value. A changed row shows the saved and current values. The curved
  arrow restores just that row. Undo reverses the restoration.
- Each tab compares against its opened document or last confirmed file write.
  A browser download without confirmation leaves that comparison intact.
  New blocks have no saved fields. The count covers the current view only.
- Reference, manual initial state and Display text depend on the block.
  Schematic exposes symbol position and lock. Layer exposes X, Z and
  orientation. Native adds Y. Moves preserve links and attached metadata.
  Unlock a symbol before restoring its diagram position.
- With multiple blocks selected, Fields follows the primary reference.
  Batch previews also list movement, orientation, activation and locking.
  Tests in test/selection-inspector.test.js and the Rail clock browser check
  verify independent restoration and history.

## 0.1.0-alpha.57

- In Signals, scroll vertically through long lists with the wheel or scrollbar.
  The time ruler remains available for seeking. Ctrl+wheel zooms. The buttons
  beside the count still jump by 24 tracks. Fit frames the current page and
  returns the wheel to zoom until Signals is reopened.
- Only 24 lanes are drawn at once. Scrolling inside that window keeps the
  existing rows. Crossing it reuses the filtered order and event index.
  The signal SVG export still contains the current window.
- Exercise the first and last lanes, page jumps, zoom, Fit and filtering in
  test/large-views.test.js and the 1-bit-memory browser check.

## 0.1.0-alpha.56

- In Workspace settings, change Signal & selection colours. Keep the
  StarMade default or choose protanopia, deuteranopia, tritanopia or
  high contrast. Preferences stay in this browser. Original wire colours,
  game textures, project records and drawing masters are preserved.
- In accessible modes, a solid outline identifies a selected component
  and dashed outlines identify its direct outputs in the schematic and
  layer plan. A filled diamond indicates ON and an empty diamond indicates OFF.
  Signal height and cursor position remain independent of colour. Native
  selection and move outlines use the selected palette without rebuilding
  geometry. Native textures keep their original appearance.
- Checks cover contrast against the workspace surface and live computed
  styles. They do not replace user testing with different visual needs.

## 0.1.0-alpha.55

- Workspace settings → Keyboard shortcuts edits 31 workspace bindings by
  recording a key combination. The active keyboard layout determines letters.
  Native brush slots retain their physical number-row and numpad locations.
  Duplicate assignments identify the other command. Escape cancels capture.
  Restore an individual binding or all defaults. Local storage keeps overrides
  across reloads. If unavailable, changes last for this session.
- Menus, shortcut help, command search and tooltips reflect these bindings.
  Display editing, F1, Escape, Tab, Ctrl+K, Ctrl+Y, the native Backspace
  alias and context-menu keys retain their dedicated behaviour. Browsers
  and operating systems can intercept combinations before Logic receives them.
- Browser checks sample the rendered-frame counter before enabling hidden
  block outlines and wait for all three settling frames after the action.

## 0.1.0-alpha.54

- In Drawing sheets, open Revisions & test reports. Record a unique index,
  date, drawing number, author and change description in the project. This
  edit is undoable. The latest entry prefills the next drawing. The register
  travels with the JSON project, embedded PDF and project QR when it fits.
  Exported subcircuits start with an independent register.
- Attach the generated simulation summary, separate from the playback cursor.
  It reports diagnostics, manual overrides, event counts and cycle timing.
  Untimed rail contacts remain distinct from server ticks.
- Run a scenario or batch in Signals first. The last completed results in
  that tab can be printed with expected and observed values, blocked checks
  and invariant results. A different circuit signature hides previous results.
  The results belong to the session and printed sheets. Save the scenario
  separately to run it again after reopening the project.

## 0.1.0-alpha.53

- Drawing sheets (13) supports A4 through A1. A3–A1 default to landscape.
  Open Construction sheets & layout to opt into nonstandard portrait.
  A2 uses 12 × 8 zones and A1 uses 16 × 12 in landscape. The title block
  and QR keep their physical dimensions.
- Add one sheet for each occupied Y level with a shared X/Z origin,
  dimensions in blocks and native orientation codes. S numbers in the
  connection list refer to these sheets. The isometric overview shows
  top references on visible faces. Use the layer sheets to see hidden blocks.
  Symbol key includes every component type present in the project.
- Sheet SVG downloads the current page including its project QR when available.
  Choose the dark schematic or white paper. Monochrome takes precedence.
  Prefer vector printing for large sheets to avoid large 300 dpi canvases.

## 0.1.0-alpha.52

- Schematic groups (50) move from the handle at the right of their header.
  Corners adjust the minimum margins around the contents. Use arrow keys
  on a handle, hold Alt for single units, press Home to fit or Escape to
  cancel a drag. A locked member prevents the entire move. Internal fixed
  routes and waypoints move with the group. Physical positions, external
  pins and the simulation stay unchanged. The handles are editor-only.

## 0.1.0-alpha.51

- Component palette (24–27) matches references, including user labels, alongside
  exact #IDs, electronic terms, native categories and Logic / Outputs keywords.
  Remove individual query terms or active filters using the chips. Hover a
  known logic component or open its details for behaviour and a wiring example.
  Construction-only types have no assumed logic link.
- Workspace settings (40) stores the schematic drag step locally. Choose
  5, 10 (default), 20, 25 or 50 units. Off keeps alignment guides. Hold Alt
  to bypass both snapping and guides during a drag.

## 0.1.0-alpha.50

- File → Preview SMTPL → Place on grid (18) shows the destination and incoming
  footprints on X/Z. Drag or use arrows, set Y independently, then insert.
  Red cells clash at the same X, Y and Z. On release the full validation
  also checks external endpoints, attached records and coordinate limits.
- Edit → Copy selection and Paste subcircuit (20) work across Logic project
  tabs with Ctrl+C and Ctrl+V. The clipboard lasts for this application session.
  Only internal links, owned records and complete groups follow the selection.
  A paste creates fresh identities in one undoable operation.
- Project home → Save selection (52) saves a named reusable part locally.
  Filter by Subcircuits to find it again, classify it or insert it into another
  project. Saved parts remain independent of later edits to the source.

## 0.1.0-alpha.49

- Project home (12–13) projects X/Y/Z positions into a compact isometric
  preview for the active circuit and each saved copy. Use the settings
  icon to edit the author, version and description as one undoable change.
  Search includes these fields alongside names and categories.
- Local library (19) supports favourite stars and named categories. Assigning
  either to a recovery or recent file makes an independent library copy.
  Organising a snapshot updates its local tags and preserves its timestamp.
  Removing a star leaves the saved copy available.

## 0.1.0-alpha.48

- Layer plan (74) shows native textures at 55% opacity for Y−1 on the left
  and Y+1 on the right. Previews follow the playback cursor and orientation.
  With no atlas, they show the block ID. The compact overview of large planes
  continues to show the current layer only. Zoom in for neighbouring faces.
- Native 3D (80) uses Section → Logic only to isolate the same types as the
  Logic palette. Ghost adds context outlines. Section cuts, picking, framing,
  link visibility and rail arrows follow the visible set. Hidden positions
  remain occupied. Restoring a tab also restores its filter.

## 0.1.0-alpha.47

- Signals (56–57) filters lanes by the current selection. Drag the label
  to move a lane or use the arrow controls. Hidden lanes retain their slots.
  Escape cancels the gesture and each tab keeps its own order.
- A/B measurements (59) show nominal Hz for a regular period based on a
  37 ms server tick. Rail contact previews report steps only.
- Breakpoints (61) can match the resulting ON or OFF value even when an
  event writes the previous value. Edge conditions require a transition.

## 0.1.0-alpha.46

- The workspace follows NPC Creator's default dark theme. The schematic,
  physical planes, signal view, native viewport and dialogs use the same
  base and surface colours. Printed sheets and dossiers keep white paper.
- VectorCraft icons replace text glyphs for controls including playback,
  pinning, favourites, navigation, export, panel actions and pop-up dialogs.
  The command ribbon switches to icons as space narrows. Compact buttons have
  accessible names. Active favourites and pins also change shape.
- Regenerate the shared path registry with `python3 scripts/interface-icons.py`
  using VectorCraft CLI 0.25.3. Rebuild the portable HTML after changing it.

## 0.1.0-alpha.45

- Print vector sheets uses an HTML link above each 38 mm QR in Chromium.
  File → Open Logic PDF can recover the authoring snapshot from those
  annotations in the absence of the download attachment. It rejects conflicting
  Logic URLs and never follows external links. A PDF printer can remove or
  rewrite annotations, so retain the original download for archival use.
- Check every link rectangle in A4 portrait and landscape and A3 landscape.
  Rasterize at 300 dpi and compare the scan with the complete project.

## 0.1.0-alpha.44

- With a ribbon tab focused, use Left and Right to wrap between Circuit,
  Navigate and Output. Home and End reach the first and last tab. Moving
  focus opens the commands without running them or stepping playback.
- Ctrl+K (Cmd+K on macOS) finds placed blocks by reference, name or ID.
  Ctrl+F remains available. Text editors keep their local shortcuts.
  See Block Editor README, Command ribbon, and NPC Creator GUIDE, search.

- Native 3D shares cube geometry when type, orientation, hit points and
  activation match. Each block keeps its position, selection and identity.
  Playback reuses visited activation states across loops and backward seeks.
  An edit releases unused buffers and closing the renderer frees the pool.
- The selection outlines are recomputed when selection order, primary block,
  geometry layout or section changes. A playback tick alone keeps them intact.
- Check Rail clock by seeking to 15, 30, 1 and 0 twice. The second pass
  should build no geometry or links. Check the QR on both PDF variants at
  300 dpi and compare the entire decoded project with the original.

## 0.1.0-alpha.43

- Large X/Z planes use the selected Y level and an index of occupied rows.
  Pan to reveal detailed cells and use Placed or F to locate a block.
  Fit shows the full plane with compact state markers at a distance.
  Zoom in to inspect textures and Y ±1 references. Selection and editing
  stay on the active layer. Adjacent labels are read-only.
- The interactive layer view switches to a viewport above 96 cells or
  when either axis exceeds the portable SVG span of 1,024 cells. The viewport draws
  up to 128 items per frame and cancels outstanding work on scroll or view
  changes. The cache holds up to 512 state-specific faces and resets
  when the project or texture source changes. The portable full-layer SVG
  retains its existing 5,000-block and 1,024-cell span limits.
- Signals shows 24 digital lanes per page. Use the arrows around the range
  counter, select a block in Placed or search across all matches. The page
  follows explicit selection changes and is saved with each project tab.
  Lane order is retained across pages. Fit shows the current page in full.
  SVG exports the current page. Display text stays in the inspector.
- The 1-bit memory fixture has 1,865 digital lanes, excluding six displays.
  Its Y=0 layer has 112 blocks. Tests also cover reaching a block at X=3000,
  adjacent layers, cancellation, state changes and an over-capacity cache.

## 0.1.0-alpha.42

- Above 300 links, choose Network in Schematic to move from numbered
  connection sheets to a continuous diagram. The generated grid follows
  saved row and column order and provides extra space for independent
  cable tracks. It does not modify the authored positions, locks or routes.
  Network shows individual native relationships including folded members.
  Arrows point toward the target. Crossings with gaps do not join.
- Fit shows a locator map of all blocks in the current filter. Pick a
  position or press F to return to the selected block. Use Placed to jump
  by name. Pan by dragging the background, and zoom with the wheel.
  Select inputs or outputs and follow Sources or Targets to the peer.
  The peer list groups duplicate references to a single block identity.
  Individual cables retain their own IDs. External locations have no block
  to select and are listed with their physical coordinates.
- Zooming and scrolling use a cached geometry index per document and
  draw wires in cancellable batches of 160. SVG export includes the entire
  filtered network, including offscreen links and initial block states.
  The PDF still uses the summary and optional connection schedule above
  the detailed router budget. Use the sheet view for extremely dense
  fan-outs where the screen cannot distinguish adjacent leads.
- Regression tests check the complete 7,753-link memory fixture, the
  257-target source and 256-source target, external endpoints, partial
  rendering and a synthetic 20,000-link parallel and reciprocal case.

## 0.1.0-alpha.41

- Schematic switches to connection sheets above 300 native links. Each
  sheet shows up to eight independent arrows, read down the left column,
  then down the right. Repeated references identify the same block.
  External endpoints retain their positions. The index follows the native
  record order and keeps duplicates, reciprocal edges and group members.
- Enter a sheet number, use the arrows, or select a block in Placed.
  Selection · outputs and Selection · inputs follow the primary block.
  An empty result means that the selected direction has no links.
  Select All links to return to the complete index. Right-click a cable
  to inspect endpoints, change colour or disconnect it.
- Sheet positions are presentation only. Moving symbols and adjusting
  waypoints belong to the detailed routed view. SVG saves the visible sheet.
  The PDF schematic remains a summary above the routing limit. Include
  the connection schedule to print all pairs. Simulation limits still apply.
- Placed shows pages of 500 matches, with a scrolling window of at most
  60 buttons. Search applies to all blocks. The schematic keeps up to
  twelve recent sheet drawings for the current index.
- Regression fixture 1-bit-memory.smtpl has 1,871 blocks, 7,753 links and
  970 sheets. The automated test compares every rendered link ID in order.

## 0.1.0-alpha.40

- Open Help or press F1 for the current tool. Eleven illustrated guides,
  a wiring legend, a symbol index, shortcuts and troubleshooting are available
  in English and French. The language choice is local. Guided practice
  highlights real controls and leaves edits to the user. Escape ends practice.
  Online and offline editions include the Logic favicon.
- Download PDF embeds the editable project as project.smlogic.json. File →
  Open Logic PDF opens that attachment in a new tab. Keep the downloaded
  original. Printing or rewriting the PDF can discard attachments and links.
- Click the QR in the title block, scan it with a phone, or choose File →
  Scan project QR and fill the frame with the code and its white margin.
  The mobile file picker requests the rear camera. Desktop accepts a photo.
  Image processing happens locally. The code opens the hosted application.
  The offline edition can read an image or PDF directly.
- The link fragment carries the entire versioned authoring snapshot including
  display text, groups, custom references, layout and native metadata. Treat
  both the link and the sheet like the project file. Anyone with a copy can
  recover its contents. Browser history can retain the URL. No server-side
  project record is required. Playback, undo, local preferences and the
  drawing form are outside the saved project.
- A single QR has finite capacity. The v1 encoder uses zlib with a fixed
  dictionary and a 2,190-byte compressed budget before URL encoding.
  Oversized projects keep the PDF attachment and show a warning in the
  drawing preview. No truncated QR is generated. PDF import accepts Logic
  downloads up to 128 MiB with a project up to 64 MiB.
- Rebuild local third-party codecs with node tools/qr-deps.mjs after npm ci,
  then run npm run build:offline. The generated asset includes license notices.

## 0.1.0-alpha.39

- File or Output → Drawing sheets · PDF opens a paper preview from the
  project. The title and local date are prefilled. Edit the drawing number,
  revision, author and date before exporting. Save defaults keeps owner, author,
  format, orientation, monochrome and schedule options in this browser.
- A4 portrait or landscape and A3 landscape, paper-friendly network colours, zone marks,
  sheet numbering, 50 mm divisions from the paper centre and four centring marks on all pages and a 180 × 40 mm title block. The title block uses ISO 7200 field families with a 20 mm binding margin and 10 mm on the other edges. These are layout conventions, without certification. Approval and verification reset on each opening. NTS means not to scale. The brand shares the StarMade lettering
  and colour family with NPC Creator and Block Editor. The Logic cube carries
  a letter L and a pulse.
- Region labels follow ISO 5457:1999 §§4.2–4.4 and Table 2, with orientation
  per Amendment 1:2010. A4 uses labels only at top and right. A3 repeats
  them on both opposite edges. Internal marks stop at the main frame except
  the four centre marks. No outer rectangle or corner extensions are drawn.
  The printed sheet is already trimmed. Print at actual size.
  References: [ISO 5457](https://cdn.standards.iteh.ai/samples/29017/e46c0ec5d98f470aab82dae76889f229/ISO-5457-1999.pdf),
  [Amendment 1](https://preview.sist.si/sist-preview/46218/8f3abee2bca6409c8a62ee1e5745901e/ISO-5457-1999-Amd-1-2010.pdf),
  [ISO 7200](https://cdn.standards.iteh.ai/samples/35446/d3b0887cb4fa47f49f8718807d3b8903/ISO-7200-2004.pdf).
- Download PDF embeds one 300 dpi JPEG per page. Print vector sheets uses
  the browser print dialog for scalable paths and selectable references.
  Check the selected paper and turn off browser headers and footers.
  The optional bill of materials groups references by type. The connection
  list keeps every directed edge and its native endpoints, including external
  records. Large drawings above the detailed routing limit use the existing
  schematic summary. Collapsed groups keep their schematic representation.
  Schedules include hidden members. No drawing option changes the project.

## 0.1.0-alpha.38

- View → Problems or Ctrl+Shift+M opens project checks. The same command
  appears under Navigate and in command search. Search references, codes,
  messages or record IDs. Filter by severity and source. Export JSON includes
  all matching findings across pages. Project files remain unchanged.
- Choose a reference to frame its block or the available endpoints of a link.
  Display syntax findings select the Terminal tab. F8 and Shift+F8 cycle
  through locatable matches outside text inputs. Open Problems again to
  rescan. Orphan metadata remains visible without a navigation target.
- Structure, simulation eligibility and Display syntax use the project inputs.
  Drawing checks cover the currently rendered detailed schematic. For summary
  drawings navigation uses the first endpoint's layer. Live events remain in Signals.

## 0.1.0-alpha.37

- Default Rail Clock and fresh SMTPL imports automatically align matching
  branches from a common source. Use Circuit → Auto layout to rearrange an
  existing drawing. Opening saved JSON preserves manual placements.
- Placed → Repeated circuits selects an ungrouped branch or exports a copy
  with its internal connections. File → Insert subcircuit inserts an independent
  copy. Reconnect external inputs and outputs in the destination project.
- Detection requires a single source, identical disjoint directed branches
  (reciprocal parent/child links allowed) and optional direct leaf outputs.
  Ambiguous graphs, depths over 64 and projects over 2,000 blocks use the
  general layout. Rail Clock has four five-block branches and two shared or
  standalone blocks. All 25 connections are drawn without bridges.

- Display module → Terminal → Expand opens a larger editor. Ctrl+Space
  completes commands, functions and variable names. Insert uses the selected
  command snippet. Ctrl+F finds literal text and supports replacing a single
  occurrence or all matches. The counter uses UTF-16 code units.
- The test pane previews one write with the existing simulator. Select a
  resolved trigger and destination, or use a custom test value. Enter one
  test variable per line as name=value. Use playback values reads the target
  and variables at the paused step. The result and variables after the write
  stay local. This is not a full traversal of every output. General Java
  regular expressions remain unsupported and are reported explicitly.
- Ctrl+Enter commits just the source as one undoable change. Empty text and
  removal of a text record are distinct. Closing asks before discarding edits.

## 0.1.0-alpha.36

- Select two or more components for Inspector → Batch. Other tabs and the
  reference field still describe the primary component. Narrow the batch
  to a block type or edit the whole selection. Keep preserves mixed values.
  The reference prefix and starting number generate names in project order.
  Review the first three names before applying. Conflicts block the edit.
- Initial activation applies only to eligible toggle inputs, never to pulses
  or calculated gate outputs. This edits the saved project. Use Signal for
  temporary playback inputs. Schematic exposes symbol locks. Layer plan
  offsets use X/Z on the selected Y layer. Native 3D allows XYZ offsets.
  Shared rotation choices respect the native styles of all selected blocks.
  Changes apply together. Undo restores the whole batch and its connections.
- Connections searches all targets by reference, ID, block name and type.
  Targets are paged in groups of 500 and each link direction in groups of
  200. Select an internal link label to focus the peer in the current view.
  The × still disconnects that specific link.

## 0.1.0-alpha.35

- 55–64. In Signals, Trace pauses playback. Follow the selected dispatch back
  to its root, or select a direct effect to inspect a branch. The chain uses
  actual causal event IDs, including delays and resets. The numbers used for
  navigation are dispatch steps. A missing parent ends the chain explicitly.
- Compare freezes the generated recording. Trace → Load trace also accepts
  File → Export trace JSON and v2 scenario results, including the CLI output.
  Use complete recordings from related revisions (up to 16 MiB and 20,000
  events). Rail contacts and tick-only runs cannot be compared to each other.
- Each step compares the receiving block ID, ideal event time and resulting
  digital level. The list shows reference → current in pages of 50. The SVG
  highlights differences on existing columns. Select a current event to
  seek. Extra events from the reference alone have no playback destination.
  The comparison does not include display text or diagnostics. A reference
  stays in its own project tab until cleared or the time domain changes.

## 0.1.0-alpha.34

- 11–20. Click the house in the header or File → Project home. Rail Clock
  still opens by default. Start a blank tab, try either example in a separate
  tab, open a project or preview a template.
- Search project names and snapshot titles. Filter by recent files, recovery
  drafts or snapshots. New tab keeps your current edits open. Open replaces
  the active tab after the usual confirmation for unsaved changes.
- Compare reads from the chosen local revision to the active document. Select
  an added or changed block to locate it in the current view. IDs are local
  to a project, so compare related revisions. Link changes use directed pairs
  of block IDs and external positions. Moving a block with its cables does not
  add links. Changes to connection records alone are flagged separately.

## 0.1.0-alpha.33

- 49–54. Select one or more symbols in Schematic and press Ctrl+G, choose
  Selection → Group or right-click. Enter a name, a frame colour and an
  optional annotation. This version supported flat groups. See alpha.70 for nesting. A single block can have its own annotated frame.
- Placed shows a project tree. Expand a row to select the entire group,
  focus a member, fold the group or edit its settings. Use current selection
  replaces its membership. Ungroup preserves all components and connections.
- Click the frame header or press Enter on it to toggle the interface.
  Folding hides internal wires and internal-only blocks on the schematic.
  Boundary blocks stay at their real sheet positions with their own contacts.
  An isolated group retains a header. Selecting members in the tree expands
  the group. Frame bounds follow their members. A coloured underline marks
  each member when other symbols are inside the same rectangle.
- Export subcircuit saves the group's last applied settings, blocks, attached
  metadata and internal links as a reusable JSON project. Boundary links stay
  in the source. File → Insert subcircuit previews a JSON project before
  insertion with an XYZ offset. Copies are independent. Duplicate a complete
  group to copy its frame. Partial copies do not inherit membership.
- Frames, annotations and folding are stored in the project and rendered in
  the schematic SVG. SMTPL and simulation retain the original physical data.
  Older builds can reject JSON files containing the optional groups field.

## 0.1.0-alpha.32

- 39–48. Right-click a cable between two placed blocks and choose Use
  cross-references. Matching X tags appear under the two symbols, on the
  output side of the source and input side of the target. Hover to follow
  the pair. Click or press Enter to jump to the opposite end. Right-click
  or use Shift+F10 and choose Show cable to recover the existing constraints.
  Sheet numbers follow the current connection order and can change on edit.
  The project stores the preference and SVG shows the pair. SMTPL retains
  the original directed connection.
- Insert component previews a change to one internal connection, including
  the old and new references. Confirm to replace it with two directed links
  through a new block. The editor picks a free cell on the source Y layer
  and a nearby diagram slot. The two new cables inherit a custom colour
  and use automatic routing. Undo restores the original connection in one step.
  The preview illustrates connectivity. Native compatibility depends on the
  chosen blocks. Verify physical placement in Layer plan or Native 3D.

## 0.1.0-alpha.31

- 39–48. Editing the schematic reuses clear channels from the active document.
  Changed contacts, fan leads, constraints and nearby obstacles invalidate
  affected paths. Bridges are rebuilt. If an automatic cable cannot pass, the
  editor retries all unlocked paths before reporting a missing route.
- Right-click a cable and choose Move segment. Point to the new position and
  click to fix the path, or press Escape to cancel. Moving a segment replaces
  its waypoints. Lock route freezes existing geometry and keeps any waypoints
  for Unlock route. Automatic route removes both constraints.
- A locked route stays at its exact sheet coordinates, including its endpoint
  lanes. Moving a terminal or covering a segment can make it impossible.
  Right-click its warning below the drawing to unlock it, or undo the move.
  Project JSON stores up to 130 points per fixed path. Edits do not change
  native links, block coordinates or playback. SMTPL has no sheet geometry.
  Reopening a project can change unlocked automatic paths.

## 0.1.0-alpha.30

- 39–48. In Schematic, choose Auto layout for the whole diagram or Arrange
  selection for a subset. Lock positions keeps symbols in place. Dragging
  shows alignment guides. Hold Alt to bypass alignment and the grid.
- Right-click a cable to select both endpoints, set its colour or add an
  ordered waypoint. Click to place it or press Escape to cancel. Remove last
  waypoint steps back through the route. Automatic route clears all waypoints.
  If a path is blocked, right-click its routing warning to recover.
- Placement never changes physical block coordinates or the directed links.
  Locks, colours and waypoints are stored in the JSON project only. Older
  readers can reject projects using these optional fields. Keep the original
  file when sharing with users of older builds.

## 0.1.0-alpha.29

- 29–38. Bookmarks, Back/Forward and project tabs retain the native camera
  position, orbit target, projection, zoom, section, ghosts, rail arrows and
  link visibility. Each project also keeps adjacent-layer visibility and signal
  following. These settings live in the current browser session.
- F fits all selected targets visible in the current diagram. Perspective
  framing retains the orbit direction. Missing targets are skipped when
  restoring a bookmark. The primary selection survives when still available.
- Signals → Follow toggles automatic lane and cursor scrolling. When disabled,
  playback still highlights the active lane and advances the cursor.

## 0.1.0-alpha.28

- 71–80. Right-click → Move, rotate, mirror… or Selection → Move, rotate,
  mirror… opens the transform preview. Choose a selected pivot, a signed
  quarter turn or a mirror, then an optional offset. Mirror X reverses X
  across the pivot's Y/Z plane. Layer plan offers Y rotation and X/Z mirrors.
- Native 3D drag moves the visible selection when grabbing a selected block.
  Dragging an unselected block moves only that block. Shift changes the
  movement axis to Y. Green and red bounds indicate whether release can
  commit. Escape cancels. An entire move is a single undo entry.
- Block styles follow the loaded catalogue with a bundled style lookup for
  offline projects. Normal and sprite direction codes follow Element.java.
  NORMAL24 uses both Oriencube directions. Convex shapes use the signed sums
  of the vertices from BlockShapeAlgorithm's orientation rows. Unsupported
  orientation codes block the operation to preserve the original document.

## 0.1.0-alpha.27

- 71–80 (partial). Layer plan → Y ±1 shows corner tags for neighbouring
  cells, including occupied X/Z positions. They stay outside selection and export.
- Ctrl+D creates a linear or rectangular array. Extra copies exclude the
  original column, rows include the starting row. Each step is a signed vector.
  New blocks keep initial data and internal links. Boundary links remain on the
  original. Each array has a single undo entry.
- Right-click → Move selection or Components → Selection → Move selection
  translates blocks and their attached records together. The top projection
  shows the old and new footprints. Invalid destinations block confirmation.
  Layer plan locks Y. Native 3D allows all three axes.

## 0.1.0-alpha.26

- 29–38, 71–80 (partial). Frame the visible selection with Focus selection.
  The view cube and projection list give six orthographic directions. Choose
  Perspective to restore the default camera. Section supports an exact plane
  or either half-space along X, Y or Z. Ghost outlines are visual context only.
  Both endpoints must remain visible for a connection to appear.
- Rail arrows use the simulation orientation table for type 662. Dragging
  shows signed XYZ displacement and straight-line distance in blocks.

## 0.1.0-alpha.25

- 65–70. Signals → Tests or Output → Test scenarios opens the editor. Schedule
  manual inputs, display text and activation or text assertions by server tick.
  Save and reopen version 2 .smscenario.json files compatible with the CLI.
  Add an assertion or import a scenario with an invariant before saving.
- Run files executes a batch in a cancellable worker. Inputs and assertions
  belong to the scenario, independent of authoring state and normal playback.
  Each case uses a fresh simulator. Assertions report expected and actual values
  on failure. Imported mutual exclusion rules are preserved and evaluated.
- Choose one to eight toggle inputs and a digital output for a truth table.
  Each combination starts from the initial state and samples at the end tick.
- Record inputs captures manual toggles, button presses and Display text at
  the current simulation tick. The recording stays with the project tab until
  replaced or closed. Export it separately. The testbench has no physical
  rail clock and does not qualify native game behaviour.

## 0.1.0-alpha.24

- 55–57. Right-click a block to pin its digital signal, or select a signal and
  use the star. Filter by reference, #type, probes or transitions. Move the
  selected lane with the up and down arrows. The view and SVG show up to 100
  matching lanes. Probes and instruments are local to the current project tab.
- 58–60. Jump between transitions and place A and B at playback steps.
  The interval is in server ticks. Two rising edges delimit a complete period.
  High time is measured between rising and falling edges. Inconsistent periods
  or pulse widths show as irregular. Rail contact previews only report steps.
- 61–64. In the Signal inspector, enable a breakpoint and choose an event,
  either edge or any transition. Cause follows the dispatch parent. Compare
  freezes the current trace until toggled off. Changes are counted by ordinal
  position using block identity, time and activation. Added or changed events
  are shaded, removed events affect the count. The loop line separates startup
  from repetition. Continuous recordings page in groups of 500 events.
  Gaps retain the last available window. SVG export includes the current page.

## 0.1.0-alpha.23
 
- Preview SMTPL can insert a template with an X/Y/Z offset. The initial offset leaves
  a free column after the existing circuit. Conflicting positions, including external
  endpoints and metadata, block insertion. Undo removes the entire insertion.

- File → New project tab opens an independent circuit. The tab strip appears
  with two or more projects. Switch with the tab buttons or Ctrl + Page Up
  and Page Down. Each tab keeps undo, selection, view, bookmarks, recovery,
  manual inputs, breakpoints and cursor. Returning regenerates paused playback.
  Open and import replace the active tab only. Save files before closing the page.

- 21–28. Components has list, compact and grid layouts. The star saves a favourite.
  Filter the current category by favourites, twelve recent brush types, types used
  in this project or available placement. Search accepts exact #IDs, partial names,
  technical names and common English and French logic terms. Name matches are highlighted.
- Schematic mode shows the circuit glyph where available. Other views keep the
  inventory artwork. Right-click or use ⋯ for details and nine local brush slots.
  In 3D press 1–9 to recall or Shift + number to store the held type. The number
  row and numeric keypad work outside text entry. The slots store type only.
- Browser storage keeps favourites, recent brushes, slots and layout. If blocked,
  these settings last for the current page. They never enter project exports.

## 0.1.0-alpha.22

- File → Project library lists recovery copies, named snapshots and the last
  five projects or templates opened from files. Changes are copied locally after
  800 ms of inactivity or on page hide. The browser may block or clear storage.
  Each session has its own recovery record. Opening a copy starts a fresh history.
- Compare counts added, changed and removed blocks by project identity. It lists
  other changed data sections. Use related revisions for meaningful comparisons.
- Save as lets you choose a file name. Preview SMTPL opens a separate preview.
  Above 100 blocks the preview shows placement only. Normal import stays direct.

## 0.1.0-alpha.21

- Press M to toggle the schematic overview. Drag its background, click a block
  or use the wheel to zoom. Alt+Left and Alt+Right revisit locations. Bookmarks
  and history last until the project changes or the page closes.
- Shift-drag right to enclose symbols or left to include intersecting ones.
  Add Ctrl to extend the selection or Alt to subtract.
- Cycle cable visibility to distinguish incoming and outgoing links or isolate
  the selection with its immediate neighbours. Native links are unchanged.
- Under Circuit, align selected symbols to the primary symbol's row or column,
  or distribute three or more between the extremes. Physical coordinates stay intact.
- Drag an output onto an input to connect, or click the ports in sequence.

## 0.1.0-alpha.20

- 1–3. Circuit, Navigate and Output ribbons, command finder (Ctrl+Shift+P)
  and local pins. Context-sensitive bands still need more actions.
- 4–8. Four workspace presets, three density options, text and icon sizing,
  draggable keyboard-accessible dividers and side-specific docking previews.
- 9–10. Tab from the page background toggles the sidebars. Focusable controls
  keep normal Tab navigation. Status shows view and block, link and selection
  counts. More view-specific readouts remain.
- 30–31, 37–38. F focuses the primary block. Ctrl+F finds placed blocks.
  Diagram tabs preserve scroll and zoom. Right-click a block to change views.
  Test multi-selection framing, playback scrolling and camera restoration separately.

## Cross-editor checks

- The ribbon, command finder, density controls, F1 guides, shortcuts and
  project home follow shared conventions. Logic uses the NPC Creator dark palette,
  portable edition, separate authoring and simulation state, and native
  link semantics.
- Recheck keyboard, pointer, export and recovery workflows after changes.
  The browser camera test loads a captured image under mobile emulation.
  Printed-sheet camera performance depends on print quality and hardware.
