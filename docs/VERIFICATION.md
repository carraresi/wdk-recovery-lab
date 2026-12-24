# Recovery Lab verification

24 December 2026 · Debian 13 · Node.js 24.24.0 · npm 11.21.3

A separate Codex session unpacked the source archive and reran the tutorial with a new dependency directory and an empty npm cache. The Bitcoin sample used Core 1.0.0-beta.24 and BTC 1.0.0-beta.19. The checks used disposable test data.

## Clean run

| Command | Elapsed | Observed result |
| --- | ---: | --- |
| `npm ci --ignore-scripts --no-audit --no-fund` | 8.415 s | 123 packages installed. Registry access was available. |
| `npm run demo` | 1.370 s | All four cases matched the expected decisions. |
| `npm run regression -- --index=1` | 0.816 s | The changed path paused the task. Exit 1 was expected. |
| `npm run regression -- --index=0` | 0.954 s | The original path and address matched. Exit 0. |
| `npm test` | 3.457 s | All 18 tests passed. None skipped. |

Three cases kept the agent paused. A valid backup from another wallet produced a different address. A change to the account index produced a different path. A damaged copy failed authentication. Only the original backup with the original settings produced a local statement.

## Limits of this check

An earlier offline-only install stopped with `ENOTCACHED` because the packages had not been cached. A preliminary run with existing dependencies passed. All timings in the table come from the subsequent fresh install and its commands, including npm startup. They do not measure the original build, human effort or time to learn the SDK.

A separate `npm start` check confirmed local startup. The first automated log check looked for a trailing slash that the startup message omits. A corrected check recognized the local URL. This rehearsal did not test the browser interface, a physical device or a live transaction. An independent human walkthrough is still needed to assess the tutorial.
