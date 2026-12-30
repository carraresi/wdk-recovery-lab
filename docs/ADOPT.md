# Will an update open the same Bitcoin accounts?

This Bitcoin testnet check catches a silent change to a receiving address before an app update ships. A neobank can apply the same test to BTC and to USD₮ accounts on EVM, Solana and TRON, with separate reference addresses for each network.

A fintech ships an update. The backup still opens, but the app now selects index 1 for a customer who used index 0. Both addresses look valid. This test catches the change before the team sends the build to a pilot user.

The [four-case demo](../README.md) compares a fresh account with a recovery attempt in the same session. That can miss an SDK change if both sides start deriving the same new address. The three files in [recovery-check](../src/recovery-check/) compare the installed code with two fixed, independently calculated Bitcoin testnet addresses. Run the same test on the current release and the proposed update.

## 1. Watch the update fail

In the starter directory, use a current Node.js 24 release and install the locked dependencies.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check:recovery -- --changed
```

Expect exit 1 and `PATH_CHANGED at index 0`. The flag simulates an app that always chooses index 1. It leaves the files and installed packages untouched.

```sh
npm run check:recovery
```

Expect exit 0 and `VERIFIED`. With the original settings, both account paths and both full addresses should match. Testing the second index also catches an implementation that always returns index 0.

If you cannot install packages yet, run `node --test tests/recovery-check.test.js` from the starter. Those tests use sample responses to exercise the comparison logic. They do not run WDK or validate an integration.

## 2. Put the check in your app

For separate WDK and application results, use the [report workflow](REPORT.md) instead. For this standalone workflow, include the [MIT notice](../LICENSE) in your project. Copy the entire [src/recovery-check](../src/recovery-check/) directory into your app's test folder. Keep the three files together.

| File | What to do |
| --- | --- |
| [check.mjs](../src/recovery-check/check.mjs) | Keep the public inputs and expected results fixed across both builds. |
| [adapter.mjs](../src/recovery-check/adapter.mjs) | Connect this file to your app's actual recovery code. |
| [recovery.test.mjs](../src/recovery-check/recovery.test.mjs) | Run this test in a clean process on each build. |

The default adapter tests WDK directly. To test the app, replace the adapter with a call to the same function your app uses to reopen a Bitcoin account. The example below assumes your app exports `restoreBitcoinAccount` and returns plain account details. Substitute your module and method. Report the network, path and address your code actually used. If your function returns a live account, read the details and dispose of it as in the supplied adapter.

```js
import { restoreBitcoinAccount } from '../../src/wallet.mjs'

export async function deriveTestAccount ({ seed, index }) {
  const result = await restoreBitcoinAccount({ seed, index, network: 'testnet' })
  return {
    network: result.network,
    path: result.path,
    address: result.address
  }
}
```

Use an isolated test profile. Disable network access, external signing, analytics and persistent storage in the test. The helper supplies fresh bytes for each request and clears its own buffer after the adapter returns. Keep this check in the test suite. Never ask customers for a recovery phrase.

## 3. Confirm that your integration can catch a mistake

From the root of the app, with its own dependencies installed, run the copied test.

```sh
node --test test/recovery-check/recovery.test.mjs
```

1. Run the test on the current release. If the baseline already fails, check which account paths the app supports before making an upgrade comparison.
2. In a local test branch, temporarily pass `index: 1` to the restore function for both requests. Confirm that the test fails at index 0. Restore the original argument and run again.
3. Add the command to your pull request checks after installing the app's locked dependencies. Run it again with the proposed update, keeping the same inputs and expectations.
4. Ask a second engineer to reproduce the result without help. Record the build and package versions, the first failing step, the owner and the next test date. Share only synthetic reproductions with maintainers.

### Investigate a failed run

| Result | First thing to check |
| --- | --- |
| `PATH_CHANGED` | Which account index and derivation settings did the app use? |
| `ADDRESS_CHANGED` | The path matches. Compare the app's input conversion and the two dependency locks. |
| `NETWORK_CHANGED` | Did the adapter select and report Bitcoin testnet? |
| `INCOMPLETE_RESULT` | Did the adapter return all three fields as strings? |
| `DERIVATION_FAILED` | The adapter raised an error. Reproduce locally with the public fixture and inspect the failing call. |
| `CHECK_UNAVAILABLE` | The starter CLI could not run the check. Verify the install and imports. Exit 2 also covers invalid command arguments. |

A failure calls for investigation. Updating the expected address to make a change pass would erase evidence of a migration problem. For an intentional migration, preserve a test for existing users and add a separate case for new accounts.

## What the fixture covers

The input is the public, 16-byte [BIP-32 test vector 1](https://bips.dev/32/#test-vector-1), bytes 0 through 15 in order. The addresses below apply [BIP-84](https://bips.dev/84/) to **testnet** with account 0, the external receiving branch and indices 0 and 1. They are specific to this exercise. Never fund them.

| Expected path | Expected address |
| --- | --- |
| `m/84'/1'/0'/0/0` | `tb1q7f0pjwhc3jzzv0w4uurm589506glv2dg2qy7ze` |
| `m/84'/1'/0'/0/1` | `tb1q3jeqwzg70pfkc9k4pvynlmfjlrrghp0c0hkeq0` |

A pass covers those two derivations. It says nothing about a real device replacement, access to a cloud backup, the user's identity, historical balances, signing permissions or other wallet paths. For a different chain or a product that deliberately uses a different path, agree on independent public test vectors for that product before using this pattern.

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
