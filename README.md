# WDK Recovery Starter

From GitHub, clone this repository and run `npm ci --ignore-scripts --no-audit --no-fund`, then `npm run playground:fixture` to generate the ignored `dist/WDK-Release-Check.html`. A source ZIP is an alternative. The fixture is a simulation; the local Node checks use WDK.

**Will your next app update reopen the same Bitcoin account?**

Suppose a customer reinstalls your app. The backup opens, but your new release starts at index 1 instead of 0. The address looks valid. Your app might now show an unfamiliar account. This starter helps you catch that change in a test build.

[Run the check](#run-the-check) · [Use your own app](docs/ADOPT.md) · [Teach it](docs/WORKSHOP.md) · [Reproduce the DX audit](docs/REPRODUCE.md)

## Try the three release checks

Open [WDK-Release-Check.html](dist/WDK-Release-Check.html) in a browser. Edit one line and rerun the comparison. A fixed index can pass the first check and fail the second. A cache can return the wrong address even when a path matches. The browser runs the actual comparison against public fixtures. The code on screen is a simplified illustration.

Choose **Use the test** to save a standalone Node.js test. Its adapter calls WDK. If you are implementing a new wallet module, the [draft Jest example](docs/WDK-Wallet-Factory-Example.md) checks index and path lookups separately. These tests need a local SDK run.

After installing dependencies, run `npm run playground` to generate `dist/WDK-Release-Check-SDK.html` using a snapshot of both addresses derived by the installed WDK. If the real addresses differ, generation stops. The resulting page replays those outputs. The browser never requests wallet data. Rebuild the portable simulation with `npm run playground:fixture`.

## Why I built it

[Shiga](https://wdk.tether.io/blog/shiga-enta-pulse-wdk-interview), a fintech using WDK, reported that a Solana dependency change disrupted address generation. Its engineers now check expected addresses before deployment. During my [Bitcoin audit](docs/REPRODUCE.md) I saw a different issue. A network setting changed which address came back for the same test input.

This independent Bitcoin example teaches the release check behind those stories. WDK derives each public account. Your application decides which identity it expects to see. The [WDK recovery guide](https://docs.wdk.tether.io/tools/backup-cloud/usage/) explains that responsibility.

## Run the check

Use a current Node.js 24 release with npm. Open the cloned repository or extracted source ZIP directory containing package.json and install the locked dependencies.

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

Copy [src/recovery-check/](src/recovery-check/) to `test/recovery-check/` in your project. Connect [adapter.mjs](src/recovery-check/adapter.mjs) to the function your app uses to restore a Bitcoin test account. Keep the expected values fixed for both builds. The default adapter checks the WDK packages directly.

```sh
node --test test/recovery-check/recovery.test.mjs
```

Follow [the integration guide](docs/ADOPT.md) to make the test fail on purpose in your own code, correct the setting and run it in continuous integration. Have another engineer repeat it. If you use a different address format or network, first establish the correct reference values for that product.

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

Use only the supplied public fixtures and disposable accounts. Never fund them or enter real wallet data. The examples do not contact a blockchain, sign payments, verify ownership, recover a lost phone or implement cloud backup. A match is only as trustworthy as the reference: establish its provenance and protect its integrity independently. A match does not prove ownership, control, historical balances, or production readiness. Two matching addresses cannot establish access to every account. Review and protect the real recovery flow separately.

Run `npm test` for the project tests after installation. Run `npm run audit:dx` separately to reproduce five findings with a locked npm fixture. That audit includes expected failures and needs npm access. See [verification notes](docs/VERIFICATION.md), the [integration log](docs/INTEGRATION.md) and the [changelog](CHANGELOG.md).

Rodrigo Carraresi designed the exercise. OpenAI Codex implemented it with Node.js and Tether WDK. The original four cases first passed at 4 min 08 s and the initial package check finished at 15 min 15 s. Those timings exclude earlier research and the subsequent work on this starter. This is an independent educational project.

[Contribute](CONTRIBUTING.md) · [Report a sensitive issue](SECURITY.md) · [Font licenses](public/fonts/)
