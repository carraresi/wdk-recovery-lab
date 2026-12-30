# Will a wallet update reopen the same Bitcoin account?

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

## Learn with your AI assistant

Complete [step 1](#1-set-up-the-starter) first. Open the project folder in your editor and paste the prompt below into your coding assistant. Use this optional exercise to repeat the failure and the correction. Read [AGENTS.md](../AGENTS.md) for the teaching and test instructions.

```text
Act as my pair programmer for WDK Recovery Starter.
Use only the bundled public test data. Do not read secrets,
contact a blockchain, install packages or edit files.

Ask me which request would fail if the app always selected index 0.
Wait for my prediction before you reveal the answer or run tests.

Read scripts/check-recovery.js, src/recovery-check/adapter.mjs,
src/recovery-check/check.mjs and tests/recovery-check.test.js.
Run each command separately, even if the first check fails.
npm run check:recovery -- --changed
npm run check:recovery
node --test --test-name-pattern="index zero hardcoded" tests/recovery-check.test.js

Report each observed result and exit code. If you cannot run a
command, say why. Keep predictions separate from observed results.
Show where the app chooses the index and where the check compares
it. Explain why the failing demo and passing unit test agree.
Keep the expected values fixed. Ask me where my own app selects
the account during recovery.
```
