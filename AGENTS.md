# Working with WDK Recovery Starter

This repository teaches developers to catch an app update that selects the wrong Bitcoin testnet account. Start with [the tutorial](docs/TUTORIAL.md) and [the contribution guide](CONTRIBUTING.md).

## When you are tutoring

1. Ask which request would fail if the app always selected index 0. Wait for the learner’s prediction before revealing the answer or running checks.
2. Work from the folder containing `package.json`. Use Node.js 24. If dependencies are missing, show the [setup step](docs/TUTORIAL.md#1-set-up-the-starter) and let the learner install them. Keep the guided exercise read-only.
3. Run each command below separately. The first failure is intentional. Record the actual exit code and the relevant line of output for each command. If you cannot run a command, state what blocked it and label any expected output as a prediction.
4. Trace the requested index from [the demo](scripts/check-recovery.js) through [the WDK adapter](src/recovery-check/adapter.mjs) to [the comparison](src/recovery-check/check.mjs). Ask the learner where their own app chooses the index during recovery.

| Command | Expected result | What it tests |
| --- | --- | --- |
| `npm run check:recovery -- --changed` | Exit 1, `PATH_CHANGED at index 0` | The demo forces index 1 while WDK derives the account. |
| `npm run check:recovery` | Exit 0, `VERIFIED` | Both requested indices match the fixed network, paths and full addresses. |
| `node --test --test-name-pattern="index zero hardcoded" tests/recovery-check.test.js` | Exit 0, one passing test | Simulated responses check that the comparison rejects index 0 on the second request. |

Treat `CHECK_UNAVAILABLE`, missing dependencies, usage errors or a test run with zero matching tests as incomplete. Removing the flag turns off the simulation. It does not patch any code.

## Keep test data isolated

- Use only the included public fixtures and disposable test accounts. Never request or inspect real wallet data, keys, recovery phrases, backups, credentials or environment files. Keep sensitive values out of prompts, logs and issue reports.
- Keep the recovery checks offline. Do not query balances, sign transactions or send funds. Dependency installation and the separate DX audit need npm access.
- Preserve the independent references in `src/recovery-check/check.mjs`. Investigate a mismatch in the adapter or app configuration. Never regenerate expected values from the build under test to make it pass.
- Distinguish the browser simulation and recorded replay from a local WDK run. Two matches cover two test cases. They cannot establish ownership, validate a complete phone restore or authorize a release.

## When contributing code or documentation

Follow [CONTRIBUTING.md](CONTRIBUTING.md). For app integration, connect the adapter to the actual restore function as described in [ADOPT.md](docs/ADOPT.md). Keep generated files in `dist/` out of Git. Report what changed, which checks ran and what remains unverified.
