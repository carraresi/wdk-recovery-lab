# Recovery Starter verification

## Version 1.1.0 review, 27 December 2026

The 12 policy tests and eight new comparison tests passed in Node.js 24. Run them without installing anything.

```sh
node --test tests/policy.test.js tests/recovery-check.test.js
```

The two fixed addresses were derived independently from a public BIP-32 vector for Bitcoin testnet. The new SDK integration checks still need an online dependency install. The registry was unavailable in the review environment. The nine integration tests in this revision remain unverified with the actual SDK. See [the adapter guide](ADOPT.md) for the expected failure, correction and release checks. Run the complete suite with npm test after installation.

The release playground uses fixed fixtures in the portable version. Its local SDK snapshot generator, the one-file SDK test and a draft Jest example for module authors still need to run with the actual packages. The Jest example belongs to a wallet module project and is outside this starter’s test suite.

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
