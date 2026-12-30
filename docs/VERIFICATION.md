# WDK Recovery Lab verification

## Developer tool review · 1.1.0

Baseline at `5c73348`, Node 24.22.3 and npm 11.19.1. The clean worktree installed 123 packages in about five seconds with a writable npm cache. The first attempt failed because this environment's default cache directory was read-only. All 29 original tests passed. A second clean install used the cached lockfile dependencies. The revised suite passed 50 tests with no skips. A fresh install with Node 22.24.0 and npm 10.9.11 also passed all 50 tests with no skips and reproduced the five DX observations. These are local results.

### Test review

| Original suite | Count | Review and follow-up |
| --- | ---: | --- |
| tests/policy.test.js | 12 | Preserved decision order, missing references, receipt checks and full address comparison. |
| tests/recovery-check.test.js | 8 | R5, lines 35–51 in the baseline. Checks such as `assert.equal(err.code, code)` missed message drift. Added exact message and index assertions. R11, malformed receipts and throwing getters had no coverage. Five new cases failed before the comparator fix. A sixth pins a cached second lookup. |
| tests/integration/module.test.js | 6 | Kept disposable accounts, real workers and revocation. Timing and random addresses vary. Fixed vectors live in the separate check. |
| tests/integration/recovery-cli.test.js | 1 | R1, lines 11 and 14. Replaced prefix checks such as `assert.match(original.stdout, /^VERIFIED /)` with exact output comparisons. |
| tests/integration/session.test.js | 1 | Kept process restart, missing and stale IDs, reload and successful retry. |
| src/recovery-check/recovery.test.mjs | 1 | Retained both real WDK lookups against fixed references. |

The other 15 new tests cover the report and wallet bridge, including an unavailable control, skipped candidate and invalid API usage. See [the executable assertions](../tests/integration/report.test.js). The original text CLI and index regression exercise each returned 1 for the changed index and 0 for the correction. The demo paused three cases and prepared one statement. The five [SDK observations](REPRODUCE.md) reproduced separately. The comparator fixes belong to the Lab.

### Versions and distribution

The previous release was v1.0.1. Package metadata is 1.1.0, with npm publication disabled. The npm latest tags observed for Core and BTC matched the installed beta.24 and beta.19, respectively. The base wallet resolved to beta.28. Keep the audit fixture's deliberate version conflict separate. The project recommends Node 24, pins 24.24.0 in .nvmrc and declares a minimum of 22.16.0. No dependency update was required.

### Browser exercise

Chromium ran all three scenarios at 1280 px with the WDK snapshot and at 390 px with the simulation. The downloaded test passed locally. The four recovery outcomes passed in the live lab and replay. A stale tab paused after restart and keyboard reload restored the session. Browser policy blocked file URLs, so automation loaded generated HTML directly. Run [playground.py](qa/playground.py) after generating both pages, and [ui.py](qa/ui.py) with the local server and replay available.

The original playground kept the previous comparison visible after an edit (playground/app.js, change handler near line 50). It now hides the ledger and details until rerun. The header identifies replay or simulation before the first action. Check both by editing a passing selection and running it again.

Estimated usability review, 20/24. Task flow 4/4 for the three repairs and download, accuracy 4/4 for explicit replay labels and independent references, platform fit 3/4 for responsive widths without device testing, states and input 3/4 for keyboard and pointer checks without touch, accessibility 3/4 for labeled controls and live results without a screen reader test, identity 3/4 for consistent Lab branding with legacy Starter materials. First-time completion, Clavis compatibility and real-device recovery remain unmeasured.

## Version 1.1.0 review, 27 December 2026

The 12 policy tests and eight new comparison tests passed in Node.js 24. Run them without installing anything.

```sh
node --test tests/policy.test.js tests/recovery-check.test.js
```

The two fixed addresses come from a public Bitcoin testnet fixture. The first review could only run the 20 tests above because the registry was unavailable. [GitHub Actions](https://github.com/carraresi/wdk-recovery-lab/actions/runs/52143207628) subsequently passed all 29 tests with Node.js 22 and 24, including the nine SDK integration tests. Both jobs reproduced the five DX findings. A successful audit run means the observations were reproducible. See [the adapter guide](ADOPT.md) for the expected failure and correction.

A separate Node.js 24.22.3 run checked both saved references and detected the changed index. The SDK snapshot generator and the one-file test from the playground also passed. The portable playground uses fixed test data. The draft Jest example for module authors remains unverified with the wallet module.

The replay includes the older four recorded WDK outcomes. The results and timing below describe previous versions.

## Version 1.0.1 · 24 December 2026

Codex ran 19 automated tests on Node 22.16.0 and 24.24.0, including one new HTTP restart test. All passed. Three CLI cases paused the agent and only the original account produced a statement. Use a current Node 24 release for the workshop. Two indirect dependencies warn about the older Node 22.16 runtime.

### What the CI matrix caught

The [first Node 22 check](https://github.com/carraresi/wdk-recovery-lab/actions/runs/51646812911) stopped during installation. Local Node 22 tests had used npm 11. The hosted runner paired Node 22.24.0 with npm 10.9.9, which required three missing optional peer entries in the lockfile. Regenerating both lockfiles with npm 10 kept the WDK versions fixed. A clean install, 19 tests and five DX checks then passed locally on Node 22.24.0 with npm 10.9.9 and Node 24.24.0 with npm 11.21.3.

### Why test the old tab?

With 1.0.0, an open tab kept the address from session A while the restarted server checked session B against its own new reference. The displayed address check said “Different” but the decision said “Agent resumed”. This was a defect in the example’s local session handling. The static replay reads a single saved run.

1. Run `npm start`, open the page and check **Original backup**. Expect a match and a local statement.
2. Keep the tab open. Stop the local server with Ctrl+C and run `npm start` again on the same port.
3. Select **Original backup** again in the old tab. The server must reject the old run ID (HTTP 412). The interface pauses the agent, hides the statement and clears progress.
4. Press Enter on **Reload lab**. Run **Original backup** again. The new reference and account should match.

The HTTP test runs in `npm test`. A separate automated run with headless Chromium 158 verified the pause, keyboard reload and successful retry. The run ID only links a page to a local session. It provides no authentication. Human usability and real-device recovery remain unmeasured.

## Original 1.0.0 baseline

24 December 2026 · Debian 13 · Node.js 24.24.0 · npm 11.21.3

A separate Codex session unpacked the source archive and reran the tutorial with a new dependency directory and an empty npm cache. The Bitcoin sample used Core 1.0.0-beta.24 and BTC 1.0.0-beta.19. The checks used disposable test data.

### Clean run

| Command | Elapsed | Observed result |
| --- | ---: | --- |
| `npm ci --ignore-scripts --no-audit --no-fund` | 8.415 s | 123 packages installed. Registry access was available. |
| `npm run demo` | 1.370 s | All four cases matched the expected decisions. |
| `npm run regression -- --index=1` | 0.816 s | The changed path paused the task. Exit 1 was expected. |
| `npm run regression -- --index=0` | 0.954 s | The original path and address matched. Exit 0. |
| `npm test` | 3.457 s | All 18 tests passed. None skipped. |

Three cases kept the agent paused. A valid backup from another wallet produced a different address. A change to the account index produced a different path. A damaged copy failed authentication. Only the original backup with the original settings produced a local statement.

### Limits of this check

An earlier offline-only install stopped with `ENOTCACHED` because the packages had not been cached. A preliminary run with existing dependencies passed. All timings in the table come from the subsequent fresh install and its commands, including npm startup. They do not measure the original build, human effort or time to learn the SDK.

A separate `npm start` check confirmed local startup. The first automated log check looked for a trailing slash that the startup message omits. A corrected check recognized the local URL. This original rehearsal did not test the browser interface, a physical device or a live transaction. An independent human walkthrough is still needed to assess the tutorial.
