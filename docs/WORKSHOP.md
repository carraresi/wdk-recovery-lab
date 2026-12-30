# Teach it · WDK Recovery Starter workshop

This Bitcoin testnet check catches a silent change to a receiving address before an app update ships. A neobank can apply the same test to BTC and to USD₮ accounts on EVM, Solana and TRON, with separate reference addresses for each network.

[WDK Recovery Starter on GitHub](https://github.com/carraresi/wdk-recovery-lab) · [Build log](INTEGRATION.md) · [Integration guide](ADOPT.md)

Rodrigo Carraresi designed the exercise. OpenAI Codex built it with Node.js 24 and Tether WDK. The first four cases passed at **4 min 08 s**. The original package check finished at **15 min 15 s**. Both times exclude prior research and later revisions.

## 1. Set up the starter

Use Node.js 24 and npm. Git is optional if you have the starter ZIP. Use only the public test data in this project. Never enter a real backup or fund the test addresses.

To use the ZIP, extract it and open the folder containing `package.json`. To start from GitHub instead, run these commands.

```sh
git clone --branch v1.1.0 https://github.com/carraresi/wdk-recovery-lab.git
cd wdk-recovery-lab
```

Install the locked dependencies. This step needs the npm registry or a populated cache.

```sh
npm ci --ignore-scripts --no-audit --no-fund
```

## 2. Run the baseline

```sh
npm run check:recovery
```

Expect `VERIFIED` and exit 0. The command uses WDK Core 1.0.0-beta.24 and BTC 1.0.0-beta.19 locally. The [browser simulation](https://rodrigocarraresi.com/tether/WDK-Release-Check.html) uses fixed public results instead.

## 3. Simulate a broken release

```sh
npm run check:recovery -- --changed
```

Expect **`PATH_CHANGED at index 0` and exit 1**. When a customer reinstalls the app, the [simulated update](../scripts/check-recovery.js) always selects index 1. Both choices give valid addresses, so checking the address format alone misses the change.

| Requested path | Path the update selects |
| --- | --- |
| `m/84'/1'/0'/0/0` | `m/84'/1'/0'/0/1` |

If you see `CHECK_UNAVAILABLE` or exit 2, check the Node.js version, install and command. The simulation could not run.

## 4. Verify the correction

```sh
npm run check:recovery
```

Expect **`VERIFIED` and exit 0**. Removing the flag restores normal behavior without editing any files. The [adapter](../src/recovery-check/adapter.mjs) passes the requested index to `wdk.getAccount('bitcoin', index)`. The [check](../src/recovery-check/check.mjs) compares both results with fixed references.

**Would forcing index 0 fix it?** Predict which request would fail, then run this unit test with simulated responses.

```sh
node --test --test-name-pattern="index zero hardcoded" tests/recovery-check.test.js
```

Look for one passing test named `rejects index zero hardcoded`. The first request matches. The second fails with `PATH_CHANGED at index 1`. The test passes because it rejects the mistake.

## 5. Add the check to continuous integration

From the starter root, repeat these two steps from the [GitHub Actions workflow](../.github/workflows/checks.yml).

```sh
npm run check:recovery
npm test
```

The [verified run](https://github.com/carraresi/wdk-recovery-lab/actions/runs/52143207628) passed the original 29 tests on Node.js 22 and 24. The HTTP test needs permission to start a local server.

For your own app, copy `src/recovery-check/` to `test/recovery-check/`. Connect `adapter.mjs` to the restore function your app calls. Return the network, path and full address it actually used. In a test branch, force index 1, confirm the failure, then pass the requested index again.

Add the following step to your pull request workflow after installing the app’s dependencies.

```yaml
- name: Check both recovery addresses
  run: node --test test/recovery-check/recovery.test.mjs
```

Run it on the current release and the candidate. Keep the same references for both. If either fails, hold the release and investigate. Deriving new expectations from the candidate can hide the bug.

**Scope.** A pass covers the network, derivation path and full address for two Bitcoin testnet indices. It cannot verify ownership, a full device restore, balances, signing or transfers. The starter does not run a USD₮ check.

## Extending this check to USD₮ / EVM

For a standard EVM account that receives USD₮, compare the wallet address. The token contract has a separate address. In your app’s test suite, set up an offline [`@tetherto/wdk-wallet-evm` manager](https://docs.wdk.tether.io/sdk/wallet-modules/wallet-evm/api-reference/) as `wallet` with a public test fixture. Save two independently verified, checksummed addresses in `expected`.

```js
import assert from 'node:assert/strict'

for (const index of [0, 1]) {
  const account = await wallet.getAccount(index)
  assert.equal(await account.getAddress(), expected[index])
}
```

Run this example against both builds with the same fixture and references. Dispose of the accounts and manager in test teardown. Check the chain ID and path separately. This illustration sits outside the Bitcoin test suite and makes no token transfer.

## Facilitator notes for a 60-minute session

Bring a test build and a teammate who can try the instructions independently. Use Node.js 24 and the public Bitcoin test fixtures. Agree on the supported path before the workshop. Teams on other networks should bring their own independently verified public fixtures and a network-specific adapter.

| Time | Exercise | Evidence |
| --- | --- | --- |
| 0–5 min | Describe the last wallet update that worried your team. | Write down the release decision and its owner. |
| 5–15 min | Follow steps 1–3 above. Compare the baseline with the broken update. | Record the first failure, elapsed time and any help. |
| 15–25 min | Restore the expected index and check both addresses. | Show the failing and passing results. Explain what each tells you. |
| 25–45 min | Connect the three files to your application and add the CI step. | Run the check against your own build or identify the first missing dependency. |
| 45–55 min | Ask a second engineer to try without coaching. | Record independent completion, assistance, unfinished or untested. |
| 55–60 min | Pick the feature a user will try and agree on a date. | Name the pilot owner, user group and next step. |

If no second engineer is available, schedule a fresh attempt. Keep unfinished teams in the denominator. A replay only introduces the problem. A passing starter check verifies the example. A Fast Track demo requires a working WDK feature in the team's own test app. A pilot requires an intended user to try that feature.

For the rest of the week, offer two 45-minute mentoring sessions per company. Ask for Friday's demo and review blockers with Engineering. With consent, track company, referral source, app, module version, first failing step, time, help, next action and date. Do not collect seeds, wallet addresses or balances.

Follow up after 30 days to ask whether the team kept the check. Confirm a first production launch separately and check current use at 30 and 90 days after launch. Obtain separate permission for any public story.
