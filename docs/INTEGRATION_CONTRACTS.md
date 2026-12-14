# Integration contracts

## Pinned source references

References inspected for this foundation:

- `blackcancer/StarMade-Decoder@b1b85001f7cbb02aee7adac0d523cbe1e2363bae`
  - `src/smd3/SmtplParser.ts`
  - `src/smd3/SmtplWriter.ts`
  - `src/smd3/index.ts`
- `blackcancer/StarMade-3D@f160edaeb804a5918733673afb56d68128648f09`
  - `package.json`
  - `src/index.ts`
- `blackcancer/StarMade-Open@e5a3b49d86943c4d618cea6512e28fa0b95901df`
  - `src/main/java/org/schema/game/client/controller/manager/ingame/CopyArea.java`
  - activation methods, delayed queues and `DisplayReplace` in `SendableSegmentController.java`
  - `ActivationCollectionManager.java`, `ActivationElementManager.java` and `AbstractUnit.java`
  - `ElementKeyMap.java` and `SendableGameState.java`

Alpha.2 implements an explicitly limited source-derived event contract from these
methods. It does not reproduce the full game scheduler or claim game qualification.
See [SIMULATION.md](SIMULATION.md) for the exact rules and excluded behaviors.

## Decoder port

Inject the actual public `smd3` exports into `new SmtplAdapter(sdk)`:

```js
{
  parseSmtpl(bytes),
  writeSmtpl(template),
  templatePositionKey(position),
  templatePositionFromKey(key)
}
```

`parseSmtpl` accepts binary bytes. `writeSmtpl` receives the following public record:

```js
{
  version, minX, minY, minZ, maxX, maxY, maxZ,
  pieces: [{ x, y, z, type, hp, active, orientation, extra }],
  connections: [{ from: targetKey, targets: [controllerKey] }],
  texts: new Map([[positionKey, initialRawText]]),
  filters: [{ position: positionKey, entries: [{ type, count }] }],
  production: [{ position: positionKey, type }],
  productionLimits: [{ position: positionKey, limit }],
  fillUpFilters: [{ position: positionKey, entries: [{ type, count }] }]
}
```

Packed keys are `bigint`; the authoring JSON stores unpacked signed integer
coordinates instead. Unpacking must round-trip exactly through the SDK packer.
Keys with unsupported high bits fail explicitly rather than aliasing another
position. No local packed-key or binary serializer duplicates Decoder.

Group order, endpoint order, duplicate edges, empty groups and metadata order are
retained at the adapter level. Byte-for-byte equivalence is not claimed: the SDK
controls serialization and the editor does not retain the original byte stream.
Unsupported versions, malformed/ambiguous data and resource overflow are rejected,
not recovered by a guessed codec.

## Native export profile

The current adapter exports versions 1–5 for the pinned native target. The default
is the document's source version, not an implicit downgrade. Version 6 input must
use explicit API conversion and fit all version-5 constraints.

| Target | Required restrictions |
|---|---|
| 1 | No text, filters, production, production limits or fill-up filters |
| 2 | No filters, production, production limits or fill-up filters |
| 3–4 | No production limits or fill-up filters |
| 1–3 block data | Type ≤ 2047, HP ≤ 255, orientation ≤ 15, reserved extra = 0 |
| 4–5 block data | Type ≤ 2047, HP ≤ 127, orientation ≤ 31, reserved extra = 0 |
| Text records | Java modified UTF-8 payload ≤ 65,535 bytes per string |

The SDK remains responsible for the binary representation. The adapter's checks
only establish representability in that representation, not block-type legality.

## Native coordinate distinction

`CopyArea.copyArea` retains selection min/max and stores each piece position
relative to the selection minimum. Therefore moving the 2D symbol must never affect
the native coordinate, and native selection bounds must not be replaced blindly
with the diagram bounds or relative piece envelope. Existing negative coordinates
are retained; native rotation and selection conversion need their own contracts.

## StarMade-3D boundary — implemented in alpha.5

StarMade-3D 1.4.2 and Three.js 0.164.1 now execute in the workbench. The
asset-dependent renderer is supplied as a prebuilt bundle. It consumes immutable
model revisions and detached runtime snapshots, preserves selection identities,
and disposes view-owned resources. Game fonts/textures/shaders come only from an
explicitly selected installation. See [NATIVE_VIEW.md](NATIVE_VIEW.md).

The source implementation baseline and build artifact provenance are separated in
references.lock.json. Bundled runtime SHA-256 checks detect accidental content
changes, but are not an independent authenticity signature.

## Tests and evidence separation

`test/helpers.js` remains a synthetic conversion/failure-handling fixture, never an
application codec fallback. `integration/sdk.test.js` now uses the shipped real
Decoder, an independent minimal byte vector, bundled renderer execution and
runtime digests. Browser campaigns run the actual renderer, file reader, Decoder
and simulation worker. These tests do not certify game-process acceptance or every
native circuit behavior. Current exact results are in QUALIFICATION.md.

## Logic project information

From alpha.49, schema 1 accepts an optional root object named `info`.
When present it contains exactly three strings named `author` (128 UTF-16
code units maximum), `version` (64) and `description` (2048). Files without
the object remain valid. Clearing all fields removes it. Older strict readers
may reject files that include it. Project JSON and embedded plan data retain
these fields, so review them before sharing a plan. Native SMTPL exports
omit them. Favourite flags and categories belong to browser storage only.
