# Compare a wallet build with a direct WDK run

Run the [setup](TUTORIAL.md#1-set-up-the-starter) once. Keep the Lab checkout and its adapter unchanged. Each command below emits one JSON object on stdout. The second command intentionally exits 1.

```sh
node scripts/check-recovery.js --json
node scripts/check-recovery.js --json --changed
```

```json
{"schemaVersion":1,"fixture":"btc-testnet-bip84-v1","mode":"simulation","control":{"code":"VERIFIED","index":null},"candidate":{"code":"PATH_CHANGED","index":0},"exitCode":1}
```

The control checks the installed WDK through the bundled adapter against [two independent references](ADOPT.md#what-the-fixture-covers). The simulation forces index 1 in the calling code. Both use the same SDK. A failed control stops the run before any candidate call. Investigate the fixture, adapter, runtime and package lock before attributing a failure to WDK.

| JSON mode | Candidate | What a successful run establishes |
| --- | --- | --- |
| control | null | Direct WDK calls matched both references. |
| simulation | Intentional app mistake | Expect a mismatch at index 0. A green simulation requires investigation. |
| application | Your restore function | The control and the supplied function each matched both references. |

Exit 0 means all requested comparisons matched. Exit 1 means a candidate network, path or address differed. Exit 2 means the control failed, a receipt was incomplete, derivation failed or the runner could not finish. A null observation means no result. An index identifies the first failed request. Invalid CLI arguments print usage on stderr and exit 2 without JSON. The original text command retains its earlier exit codes.

## Run with your wallet

Use Node 24, a pinned local checkout and your wallet's locked test dependencies. Import the [bridge](../examples/wallet.mjs) from a test runner in your app. Replace the second import with your own test entry point.

```js
import { checkWallet } from '../wdk-recovery-lab/examples/wallet.mjs'
import { restoreBitcoin } from './test/offline-restore.mjs'

const report = await checkWallet(restoreBitcoin)
console.log(JSON.stringify(report))
process.exitCode = report.exitCode
```

The bridge passes a fresh public Uint8Array as `seed`, a numeric `index` (0 then 1) and `network: 'testnet'`. Return plain strings for the **observed** network, path and address. Use the app's actual selection and cache logic. Dispose of any live account and manager in a finally block. The helper clears its input buffer after each call. The wallet must clear copies and suppress its own logs. Run in a disposable offline process with no signing, storage, analytics or external services. The runner cannot sandbox arbitrary application code.

In CI require mode `application`, both codes `VERIFIED`, schema 1, the expected fixture and exit 0. Fail on missing output, timeout or invalid JSON. Record both build IDs, Node version and both dependency locks alongside the report. Reproduce the first difference with one variable changed at a time. A candidate mismatch can reflect configuration, a dependency or application logic.

## Clavis Wallet pilot

The bridge is a proposed test contract. Clavis compatibility remains unverified. No Clavis code or credentials are required for the Lab tests.

1. Confirm that the isolated Clavis restore path supports this public seed format and Bitcoin testnet BIP-84 account 0, external branch. If it differs, stop and establish a separate independently reviewed fixture.
2. Have the wallet maintainer map the test entry point to the real restore flow in a separate test branch. Keep the Lab control unchanged. Run the current build in a fresh process.
3. In the test wrapper, force index 0 and expect PATH_CHANGED at 1. Return a cached first address with the correct second path and expect ADDRESS_CHANGED at 1. Remove each fault and repeat on the proposed build.
4. Record both reports and ask a second developer to reproduce them. A pass covers two receiving addresses. Device recovery, signing, ownership and production rollout remain separate decisions.
