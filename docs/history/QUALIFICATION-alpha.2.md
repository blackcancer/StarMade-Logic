# Qualification — 0.1.0-alpha.2

Delivery date: **2026-09-23**. Incremental source delivery from alpha.1.
This report records executed checks separately from prepared, blocked and absent
features. It is **not a native-game compatibility certificate**.

## Executed environment

Linux; Node.js **22.16.0**, npm **10.9.2**, TypeScript CLI **5.8.3**.
No native SDK checkouts or game assets are bundled or available in the tested tree.

## Executed checks

| Check | Result | Evidence |
|---|---|---|
| Every delivered JS/MJS file parses; reference commits are full SHA values | PASS | `evidence/validation.txt` |
| Local tests: model, history, adapters, exports, HTTP, simulation, CLI and worker protocol | **88 passed, 0 failed, 0 skipped** | `evidence/validation.txt` |
| V8 coverage of loaded production files under `src/**/*.js` | **100% lines; 99.59% branches; 100% functions** | `evidence/coverage.txt` |
| Public browser-safe core JSDoc check with ES2023 + DOM library types | PASS | `evidence/typecheck-core.txt` |
| Positive Display/delay scenario | **9/9 assertions and 1/1 invariant passed; CLI exit 0** | `evidence/demo-scenario.json`, `.txt` |
| Deliberately unsafe overlap scenario | **Detected invariant failure at ideal time 0 ms, causal event 1; CLI exit 1** | `evidence/transient-overlap.json`, `.txt` |
| Same negative scenario's timestamped assertions | **9/9 pass**, while transient invariant correctly remains failed | `evidence/transient-overlap.json` |
| Actual browser-worker entry running in a separate Node worker thread | PASS; batch yields after 128 events, reset clears queue, errors return structured replies | `test/scenario-cli.test.js` and validation log |
| Generated authoring SVG parses as XML; all nine block identities occur once | PASS | `evidence/example-export-check.json` |
| Local HTTP availability and capability response during real-browser attempt | PASS; simulation advertised, Decoder absent and native3D false | `evidence/browser-attempt.json` |

There are **47 additional tests** relative to alpha.1's 41-test baseline. The
negative overlap example is intentional diagnostic data, **not a failing unit
test**. Its expected failed outcome is asserted by a passing regression test.

### Coverage scope

Coverage excludes browser DOM interactions, host/installer CLI scripts, third-party
SDK implementations and native Java/game branches. The worker entry is executed by
a Node adapter but is outside the reported `src/**/*.js` coverage filter. This is
not 100%-branch qualification: `src/server/app.js` is at **98.36% branches** and
`src/simulation/LogicSimulator.js` is at **98.58% branches**. Other listed production
modules report 100% lines/branches/functions. No coverage-ignore directives were
added to obtain these numbers.

The check verifies source parsing and lock-file SHA syntax. It does not fetch or
verify that the SDK builds on disk match those pins, because those SDKs are absent.
TypeScript checks the public browser-safe core graph; it does not establish UI or
HTTP runtime type correctness. A file executing is not proof of native semantics.

## Important exercised behaviors

The simulator tests cover current-state AND/OR inputs, NOT, true-event flip-flop
behavior, unchanged-state propagation suppression, source adjacency, ambiguous /
missing source rejection, raw text vs absent records, UTF-16 deletion, literal
replacement parsing, unsupported expression/regex/variable rejection and safety
limits before text expansion. Display fan-out is checked for atomic failure and
aggregate memory accounting without order-dependent false rejection.

Event tests cover causal identity vs chronological dispatch, stable equal-time
ordering, deadlines strictly later than 500 ms on the ideal integer clock,
superseded delay events, explicit vs delegated delay input, queue/session bounds,
trace retention budgets, breakpoints before dispatch, reset and detached-state
access. Physical changes invalidate a simulation fingerprint; presentation-only
changes do not. Tests do not alter authoring data while running scenarios.

Scenario tests include malformed input, invalid references, empty-check rejection,
null text, timestamped expectations, initial and intra-timestamp invariants,
blocked/faulted execution and CLI exit codes 0/1/2. A blocked campaign never turns
unexecuted checks into successes. CLI output cannot directly replace its named
project/scenario input paths.

The real loopback HTTP tests also serve the new simulation worker/UI modules with
MIME/security headers. They retain prior Host/Origin restrictions, traversal and
server-source rejection, input-type checks and actual chunked-overflow HTTP 413.
Synthetic adapter ports test delegation, not native SMTPL bytes.

## Blocked / not performed

| Campaign or feature | Status | Explanation |
|---|---|---|
| `npm run test:integration` against real SDKs | **BLOCKED: 3 tests failed for missing SDK files** | No compiled Decoder / StarMade-3D in `.sdk`; no tests skipped or replaced with mocked success |
| Real Chromium page / DOM / browser-worker startup | **BLOCKED** | Navigation returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` before interaction |
| Browser screenshot | NOT PRODUCED | Page could not be opened; no substitute mockup was presented as evidence |
| Native game template acceptance | NOT RUN | No matching runnable StarMade fixture campaign |
| Native-game simulator trace parity | NOT RUN | Synthetic expected traces only; all outputs retain `nativeGameQualified: false` |
| Native 3D rendering and Display glyph preview | NOT IMPLEMENTED | SDK pin retained, but renderer adapter not yet connected |
| General Java regex, Display arithmetic/custom variables, sensors and wider native systems | NOT IMPLEMENTED | Unsupported behavior is explicit; see the closed catalogue and simulation contract |
| Large-circuit / hardware performance | NOT QUALIFIED | Fixed budgets are safeguards, not measured performance targets |

See `evidence/integration-attempt.txt` and `evidence/browser-attempt.json`. Browser
policy was not modified or bypassed. The separate Node worker-thread test adapts
message plumbing only and must not be reported as Chromium visual qualification.

## Reproduce

```sh
npm run validate
npm run test:coverage
npm run typecheck:core
npm run demo:simulation
npm run simulate -- --project examples/display-simulation.smlogic.json --scenario examples/transient-overlap.smscenario.json --output overlap.json
```

The last command is expected to return **1**. It demonstrates the diagnostic case.
On a machine with the required repository access, run SDK installation and the
separate integration suite. With Python, playwright and an installed Chromium,
`python tools/browser-smoke.py` repeats the real-browser campaign; set
`CHROMIUM_PATH` or `BROWSER_TEST_PORT` as appropriate. A BLOCKED report is not PASS.

Before promoting native-compatibility claims, complete actual browser interaction,
matching native template import/export, independent native circuit traces, initial
manager/collection behavior, Display physical replacement and server timing checks.
All observed differences must either be corrected or retained in an explicit
limited compatibility profile.

Historical alpha.1 results are archived under `docs/history/` and
`evidence/alpha.1/`; they are not substituted for this delivery's results.
