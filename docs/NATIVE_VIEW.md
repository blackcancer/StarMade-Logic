# Native 3D view contract

## Ownership

The immutable LogicDocument is the only authoring truth. The native renderer
consumes snapshots, reports picked block IDs and owns only disposable view/GPU
resources. Camera changes, glyph rasterization and frame updates never modify
initial state. The simulator publishes a separate transient state snapshot.

## Implemented pipeline

`web/native/runtime.js` calls StarMade-3D's encoded block geometry, state/face
texture mapping, shader material, clip-plane/light updates and Display panel API.
The geometry stays in local block-centre coordinates. The native shader corpus is
provided by the selected installation; all required .glsl/.vsh/.fsh/.gsh/.csh
resources are collected, with explicit budgets. Normal textures support PNG and
TGA, including the native single-image ZIP carrier. Color-space and flip settings
follow the SDK texture loader contract. No generated block artwork is used.

Connections use `src/visual/NativeConnectionGeometry.js`: eight sides, radius 0.1,
straight centre-to-centre segments, open ends, native local basis, quad-to-triangle
winding, white Phong material with shininess 64 / specular 0.9. Only recorded links
whose endpoints are eligible and more than one Manhattan unit apart are drawn.
This is a source-derived ConnectionDrawer adaptation, not a generic graph edge.
The example has seven recorded control links but six visible native tubes because
the Display destination does not request a drawn logic connection in this config.

Native source: `src/main/java/org/schema/game/client/view/effects/ConnectionDrawer.java`
at StarMade-Open commit `e5a3b49d86943c4d618cea6512e28fa0b95901df`.

## Resources and failure handling

Portable HTML reads an explicitly selected game directory into ephemeral object
URLs. The server mode supplies the same manifest through a strict local allowlist.
Neither mode writes to the installation. No texture, shader or font binary is
bundled. Close/reload releases view-owned textures/materials/geometries/fonts and
object URLs. Hiding the native tab suspends its frame loop.

An incomplete folder, invalid config, unsupported detailed model, unavailable
texture sheet, shader compile failure or missing WebGL2 prevents native rendering
and shows a specific message. No substitute cubes or schematic curves are shown.
The renderer profile is Default/128. Custom pack/model profiles are not certified.

## Qualification boundaries

The actual portable app was executed in headed Chromium 144 through Xvfb with
SwiftShader. Native shaders compiled, all example block meshes and Display panels
rendered, the simulation changed the rendered state, raycast selection synchronized
with the inspector, camera controls preserved the model, and real PNG/SMTPL exports
were examined. Exact game frame pixel parity, game physics, complete lighting and
all server timing behavior remain outside this evidence. HTTP transport has real
loopback tests, but this managed container blocks Chromium HTTP navigation.

## Alpha.6 construction and incremental rendering

Construction callbacks now report face/plane candidates to the host command layer.
The native scene never mutates the authoring document. Preview validation, group
selection and resource reuse are specified in `CONSTRUCTION.md`. Fixed symbols
and the original digital Signals view remain separate from native geometry.

Unchanged meshes and Display objects are reused. Moving blocks updates positions
and their link geometry; updating states does not rebuild every link or panel.
A recoverable model failure can be corrected through Undo with the same loaded
assets. This does not recover a broken shader or certify detailed LOD models.
