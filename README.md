# WDK Recovery Lab

Will a wallet update reopen the same Bitcoin accounts? Run two offline Bitcoin testnet checks against fixed references. Compare the network, derivation path and full receiving address at indices 0 and 1.

An independent developer tool by [Rodrigo Carraresi](https://github.com/carraresi) · [MIT](LICENSE) · [Integration guide](docs/REPORT.md) · [Reproducible WDK findings](docs/REPRODUCE.md)

## First run

Use Node.js 24 and npm. The [v1.1.0 release](https://github.com/carraresi/wdk-recovery-lab/releases/tag/v1.1.0) includes the standalone playground and the four-case replay. From the project root, run

```sh
npm ci --ignore-scripts --no-audit --no-fund
node scripts/check-recovery.js --json
```

Expect a verified WDK control and a null candidate. To see the difference, run `node scripts/check-recovery.js --json --changed`. The simulated app requests the wrong index. The control still passes and the candidate returns `PATH_CHANGED` at index 0 (exit 1).

**Test your wallet** with the [offline bridge](examples/wallet.mjs) and [CI report guide](docs/REPORT.md). Keep the Lab adapter intact for this workflow. For a standalone test inside your project, use the [three-file starter](docs/ADOPT.md). The local package keeps its original name, `wdk-recovery-starter`. No npm publication is required.

## Start here

- **[Which address should come back?](https://rodrigocarraresi.com/en/projects/wdk-recovery-lab/)** ([Português](https://rodrigocarraresi.com/projects/wdk-recovery-lab/)) — Pick an index in a short simulation. Then [read a sample bug report](https://rodrigocarraresi.com/en/devrel/#integration-review) to see why the app team needs to test both addresses.
- **[Try it in your browser](https://rodrigocarraresi.com/tether/WDK-Release-Check.html)** — Change one line in a simulation and see which test fails. No installation or wallet required.
- **[Build it locally](docs/TUTORIAL.md)** — Run WDK with Node.js 24. Reproduce a broken update, check both addresses and connect the test to your own app.
- **[Learn with your AI assistant](docs/TUTORIAL.md#learn-with-your-ai-assistant)** — Copy the prompt, predict the failure and ask your assistant to trace the result through the code. The [agent guide](AGENTS.md) explains the exercise and its limits.

Use only the bundled public Bitcoin testnet data. Never enter a real backup or fund the example addresses.

[Quick commands](#run-the-check) · [Integration guide](docs/ADOPT.md) · [DX audit](docs/REPRODUCE.md)

## Try the three release checks

In the [playground](https://rodrigocarraresi.com/tether/WDK-Release-Check.html), edit one line and rerun the comparison. A fixed index can pass the first check and fail the second. A cache can return the wrong address even when a path matches. The browser runs the comparison against public fixtures. The code on screen illustrates the setting that changed.

Choose **Use the test** to save a standalone Node.js test. Its adapter calls WDK. If you are implementing a new wallet module, the [draft Jest example](docs/WDK-Wallet-Factory-Example.md) checks index and path lookups separately. These tests need a local SDK run.

After installing dependencies, run `npm run playground` to generate `dist/WDK-Release-Check-SDK.html` using a snapshot of both addresses derived by the installed WDK. If the real addresses differ, generation stops. The resulting page replays those outputs. The browser never requests wallet data. For an offline simulation, run `npm run playground:fixture` and open `dist/WDK-Release-Check.html`. The starter ZIP from the [sample app](https://rodrigocarraresi.com/tether/#sample) already includes this file.

## Why I built it

[Shiga](https://wdk.tether.io/blog/shiga-enta-pulse-wdk-interview), a fintech using WDK, reported that a Solana dependency change disrupted address generation. Its engineers now check expected addresses before deployment. During my [Bitcoin audit](docs/REPRODUCE.md) I saw a different issue. A network setting changed which address came back for the same test input.

This independent Bitcoin example teaches the release check behind those stories. WDK derives each public account. Your application decides which identity it expects to see. The [WDK recovery guide](https://docs.wdk.tether.io/tools/backup-cloud/usage/) explains that responsibility.

## Run the check

Follow the [full tutorial](docs/TUTORIAL.md) for setup and troubleshooting. If you already have the project, open the folder containing `package.json` and use Node.js 24 with npm.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check:recovery -- --changed
```

**Expect a deliberate failure.** The simulated update selects index 1 for both requests. The check should return `PATH_CHANGED at index 0` and exit 1. A dependency error or `CHECK_UNAVAILABLE` means the exercise could not run.

Run the normal settings next.

```sh
npm run check:recovery
```

Expect `VERIFIED` and exit 0. The check compares the network, path and full address at indices 0 and 1 with fixed public test data. Repeating it on a proposed upgrade can expose an unintended change even when the new build consistently produces the same wrong address.

## Add it to your release checks

For a standalone test, copy [src/recovery-check/](src/recovery-check/) to `test/recovery-check/` in your project. Connect [adapter.mjs](src/recovery-check/adapter.mjs) to the function your app uses to restore a Bitcoin test account. Keep the expected values fixed for both builds. The default adapter checks the WDK packages directly.

```sh
node --test test/recovery-check/recovery.test.mjs
```

Follow [the integration guide](docs/ADOPT.md) to make the test fail on purpose in your own code, correct the setting and run it in continuous integration. Have another engineer repeat it. If you use a different address format or network, first establish the correct reference values for that product.

### Extending this check to USD₮ / EVM

An EVM wallet receiving USD₮ needs its own fixed addresses. The [EVM example at the end of the tutorial](docs/TUTORIAL.md) compares the receiving account at two indices. The automated suite covers Bitcoin only.

## Explore four recovery outcomes

For the original facilitated lab, use the [recovery workshop](docs/RECOVERY-WORKSHOP.md).

Run `npm run demo` for the CLI or `npm start` for the local web app at http://127.0.0.1:4173/. Stop it with Ctrl+C. For a recorded walkthrough, open `dist/WDK-Recovery-Lab.html` from the ZIP. The recording uses synthetic accounts from a previous WDK run. To generate a new one, run `npm run replay`.

| Try | What happened | What to do |
| --- | --- | --- |
| Changed index | The copy opened at another path. | Check the app settings before asking for another backup. |
| Original backup | The path and full address match. | Report a match to the exercise reference. |
| Another wallet | A valid backup gives a different address at the same path. | Ask the user to check which backup they chose. |
| Damaged copy | The copy fails authentication. | Stop and request an intact copy. |

The interactive exercise [restarts a wallet worker](src/lab.js) while its coordinator keeps a temporary key and a separate reference. The [worker](src/receipt.js) derives an address with WDK. The [decision](src/policy.js) checks the returned public data. The separate release test keeps expectations fixed across builds.

## Scope and verification

Use only the supplied public fixtures and disposable accounts. Never fund them or enter real wallet data. The examples do not contact a blockchain, sign payments, verify ownership, recover a lost phone or implement cloud backup. Check the source of each reference and protect it independently. A match does not prove ownership, control, historical balances, or production readiness. Two matching addresses cannot establish access to every account. Review and protect the real recovery flow separately.

Run `npm test` after installation. All 50 tests passed locally on Node 22.24.0 and 24.22.3. [GitHub Actions](https://github.com/carraresi/wdk-recovery-lab/actions/runs/52143207628) passed the original 29 tests on Node.js 22 and 24. Run `npm run audit:dx` separately to reproduce five findings with a locked npm fixture. That audit includes expected failures and needs npm access. See [verification notes](docs/VERIFICATION.md), the [integration log](docs/INTEGRATION.md) and the [changelog](CHANGELOG.md).

Rodrigo Carraresi designed the exercise. OpenAI Codex built it with Node.js 24 and Tether WDK. The first four cases passed at **4 min 08 s**. The original package check finished at **15 min 15 s**. Both times exclude prior research and later revisions. This is an independent educational project.

[Contribute](CONTRIBUTING.md) · [Report a sensitive issue](SECURITY.md) · [Font licenses](public/fonts/)

## Reuse

Keep the [MIT notice](LICENSE) with copies of the project code, including the standalone starter. The bundled [fonts](public/fonts/) retain their SIL Open Font Licenses. WDK Core and the Bitcoin module use Apache-2.0. Review dependency licenses before redistribution.
