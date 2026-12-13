# Workbench visual policy — alpha.5

The user-facing tabs are Schematic, Layer plan, Signals and Native 3D.
There is no Symbols tab and no editable symbol catalogue. The smooth SVG pack
remains an internal, read-only block identity asset. All state-paired variants
share geometry. State resolution follows the installed reference: base texture
when active, adjacent texture when inactive for flagged pairs.

Signals is a digital step-waveform view matching the original alpha.3 design:
plateaus, vertical transitions, shared event columns, labels and explicit gaps.
Each column is a distinct event, even at the same ideal timestamp. Its spacing is
not elapsed time. Display-only blocks stay out of the boolean lane list.

Native 3D is an actual StarMade-3D renderer, not the analytical isometric cube
view. See NATIVE_VIEW.md for source mapping, native connection rules, resources,
GPU lifecycle and qualification. Other views remain usable without game assets.

The user's SVG path geometry is preserved. Missing Display glyph #479 remains a
numeric identity in 2D, while its native textured block and holographic text panel
render normally in 3D. A user label never selects or changes an icon.
