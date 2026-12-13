# Qualification — 0.1.0-alpha.1

Archived report. Historical logs are kept separately under `evidence/alpha.1/`.

Delivery date: **2026-09-23**. This report distinguishes executed checks from
prepared campaigns. It is not a native-game compatibility certificate.

## Executed locally

Runtime: Node.js 22.16.0, npm 10.9.2, Linux.

| Check | Result | Evidence |
|---|---|---|
| Every delivered JS/MJS file parses; references use full SHAs | PASS | `evidence/alpha.1/validation.txt` |
| Core/model/adapter/export tests and actual local HTTP tests | **41 passed, 0 failed, 0 skipped** | `evidence/alpha.1/validation.txt` |
| V8 coverage, all imported files under `src/**/*.js` | **100% lines; 99.71% branches; 100% functions** | `evidence/alpha.1/coverage.txt` |
| Public browser-safe core JSDoc check, ES2023+DOM, TypeScript 5.8.3 | PASS | `evidence/alpha.1/typecheck-core.txt` |
| Generated example SVG parses as XML and contains all three symbols | PASS | `evidence/alpha.1/example-export-check.json` |

V8 coverage is restricted to `src/**/*.js`. It does not include browser interaction
coverage, installer/startup scripts, third-party SDK implementations or native game
branches. The server module is at **98.36% branches**, so this is not a 100%-branch
qualified delivery. The non-server core files currently report 100% lines/branches;
this metric does not establish semantic correctness against StarMade.

The HTTP checks use actual loopback sockets, including Host/Origin restrictions,
blocked path traversal and server-source access, MIME checks, malformed JSON,
SMTPL adapter delegation, missing-SDK responses, oversized Content-Length and a
64-MiB-plus-one-byte chunked upload. The latter must receive HTTP 413, not a
prematurely destroyed response.

Model checks exercise complete current-field adapter round trips, attached metadata
remapping, external/orphan record preservation, deletion, identity collisions,
transaction rollback, savepoints and transient-state isolation. Text/export tests
include absent versus empty records, Unicode/NUL, isolated UTF-16 surrogates, Java
modified UTF byte limits, XML escaping and CSV formula protection.

## Prepared but not qualified

| Campaign / feature | Status | Reason |
|---|---|---|
| Isolated installation of the two real SDKs | NOT EXECUTED | SDK checkouts were not locally available; container network access was unavailable |
| `npm run test:integration` | BLOCKED / 3 dependency failures | Real Decoder and StarMade-3D files were missing; the command fails rather than skips |
| Browser interaction and visual smoke test | BLOCKED | Chromium navigation returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` |
| Browser screenshot | NOT PRODUCED | The page could not be opened in Chromium |
| Native game template acceptance | NOT EXECUTED | No matching runnable game/fixture campaign available |
| StarMade-3D visual integration | NOT IMPLEMENTED | Pinned and prepared by setup only |
| Native simulation and Display commands | NOT IMPLEMENTED | RuntimeState is detached storage, not a simulator |
| Large-circuit performance and full UI virtualization | NOT QUALIFIED | Explicit budgets are rejection limits, not measured performance targets |

See `evidence/alpha.1/integration-attempt.txt` and `evidence/alpha.1/browser-attempt.json` for the
blocked campaigns. No SDK test is substituted with a mocked success. The synthetic
port used by local tests is expressly documented in `test/helpers.js` and does not
implement a native binary codec.

## Acceptance still required before advancing compatibility claims

Run the pinned SDK setup and all integration checks on a connected development
machine. Then exercise the browser manually or with a browser harness: create and
reload a project, drag a symbol without moving its physical coordinates, change a
physical position and verify every attached record, undo/redo, edit Display text,
check dirty-state prompts and asynchronous save behavior, import a real template,
export it, and verify acceptance in the matching game.

For simulation, establish independent native expected traces for each supported
block and Display operation. A deterministic but unverified generic simulator is
not a replacement for these traces. The current disabled controls must remain
explicit until the corresponding implementation and validation exist.
