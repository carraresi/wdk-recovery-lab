# Reproduce five Bitcoin onboarding findings

**24 December 2026 · WDK Core 1.0.0-beta.24 · BTC 1.0.0-beta.19**

Start in the [project root](../README.md) with Node.js 24 and npm. The [integration journal](INTEGRATION.md) records the first run. These checks repeat its observations with disposable data.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run audit:dx
```

**What a passing audit means.** The installed versions reproduced the documented behavior, including the surprises. An unexpected result exits nonzero. Check install errors first. An SDK change can be an improvement. Keep this baseline and evaluate the new release separately. Run `npm test` to check the sample's own behavior.

The [runner](../scripts/audit-dx.js) installs a [locked fixture](probes/fixture/package.json) with lifecycle scripts disabled in a temporary directory, then removes it. npm needs registry or cache access. The wallet checks run locally without balance calls or transfers. No wallet input is accepted. For a shorter run after setup, `npm run probe` covers findings 1, 5 and 2 without installing the fixture.

## 1. Three settings, two accounts

[Run the comparison](probes/compare.mjs) with `node docs/probes/compare.mjs`. Each run holds the same disposable input and account index across settings. The check compares full addresses in memory.

| Network setting | Returned path | Prefix | Same address as explicit bitcoin |
| --- | --- | --- | --- |
| `bitcoin` | `m/84'/0'/0'/0/0` | bc1 | Yes |
| Omitted | `m/84'/1'/0'/0/0` | bc1 | No |
| `mainnet` | `m/84'/1'/0'/0/0` | bc1 | No |
| `testnet` control | `m/84'/1'/0'/0/0` | tb1 | No, as expected |

Two inputs need separate decisions. The [BTC guide](https://github.com/tetherto/wdk-docs/blob/38f5ef1d2cd915306f13b425e596d22f547b69af/content/docs/sdk/wallet-modules/wallet-btc/configuration.mdx#L276-L286) gives `bitcoin` as the default. The [Node quickstart](https://github.com/tetherto/wdk-docs/blob/38f5ef1d2cd915306f13b425e596d22f547b69af/content/docs/start-building/nodejs-bare-quickstart.mdx#L125-L129) passes `mainnet` explicitly. The [tagged source](https://github.com/tetherto/wdk-wallet-btc/blob/v1.0.0-beta.19/src/wallet-account-btc.js#L117-L134) selects a coin type and an address network separately. A prefix alone misses the account change.

**Prior work.** [Issue #140](https://github.com/tetherto/wdk-wallet-btc/issues/140) and [PR #141](https://github.com/tetherto/wdk-wallet-btc/pull/141) precede this exercise. The PR credits [wdk-conform](https://github.com/let-the-dreamers-rise/wdk-conform). Its signer change merged on 10 November, defaulting an omitted network to `bitcoin` and rejecting unsupported names. The [branch README](https://github.com/tetherto/wdk-wallet-btc/blob/0f57a9f4f186e4ccba6f29a9360d3f016f962bd9/README.md#L28) describes that behavior from beta.18. The installed beta.19 yielded the table above. The cause of the discrepancy remains unverified.

**Proposed check for Core.** On a named npm release, omitted and explicit `bitcoin` must agree. An unsupported name must fail clearly before returning any account. Test existing account fixtures separately using their saved paths and full addresses. Ask an integrator to confirm the upgrade before closing the report. The lab uses explicit `testnet`.

## 2. A migration example depends on the release

Run `node docs/probes/migration.mjs`. The [migration probe](probes/migration.mjs) uses testnet and the same input for three calls. With BTC beta.19, the [branch example](https://github.com/tetherto/wdk-wallet-btc/blob/0f57a9f4f186e4ccba6f29a9360d3f016f962bd9/README.md#L26) using `type: 'p2pkh'` produced the same path and address as `bip: 84`. The [tagged example](https://github.com/tetherto/wdk-wallet-btc/blob/v1.0.0-beta.19/README.md#L26) using `bip: 44` produced the expected legacy path. A developer following the wrong version could open another account without seeing an error.

**Proposed check for DevRel.** Link each release to the matching migration guide. Verify that both legacy and current fixtures reopen at the saved path and full address on every supported version.

## 3. Two base versions change which errors get caught

Run `npm run audit:dx` and read both lines marked 03. The [install example](https://github.com/tetherto/wdk-docs/blob/38f5ef1d2cd915306f13b425e596d22f547b69af/content/docs/sdk/wallet-modules/wallet-btc/guides/get-started.mdx#L16) pins the base wallet to beta.17. The [BTC package](https://github.com/tetherto/wdk-wallet-btc/blob/v1.0.0-beta.19/package.json) requires beta.28. The fixture fixes BTC at beta.19 for repeatability.

The same [error handler](probes/errors.mjs) deliberately requests unsupported BIP 45. It verifies the error name and message. With two copies of the class, `error instanceof ValueError` returned false. The root install resolves a single beta.28 and returned true.

**Proposed check for DevRel.** Remove the extra base pin. A clean install following the guide should resolve one base version and catch the expected error by class.

## 4. Two connection examples fail a type check

Run `npm run audit:dx` and read line 04. [The compiler input](probes/config.mts) checks object literals against the published `BtcWalletConfig`. TypeScript 5.9.3 reported TS2322 for `mainnet`. With a supported network, top-level `host` from the [Node guide](https://github.com/tetherto/wdk-docs/blob/38f5ef1d2cd915306f13b425e596d22f547b69af/content/docs/start-building/nodejs-bare-quickstart.mdx#L125-L129) and `provider` from the [SDK overview](https://github.com/tetherto/wdk-docs/blob/38f5ef1d2cd915306f13b425e596d22f547b69af/content/docs/sdk/get-started.mdx#L96-L98) each produced TS2353. A [nested client](https://github.com/tetherto/wdk-docs/blob/38f5ef1d2cd915306f13b425e596d22f547b69af/content/docs/sdk/wallet-modules/wallet-btc/configuration.mdx#L14-L24) compiled. This checks types only. Endpoint connectivity remains untested.

**Proposed check for Platform Engineering.** Publish both examples from a common typed configuration. Require both to compile unchanged against the npm package.

## 5. A saved path and a restore argument differ

Run `node docs/probes/compare.mjs`. Passing the entire testnet `account.path` to `getAccountByPath` raised `ValiError`. Passing the [documented suffix](https://github.com/tetherto/wdk-docs/blob/38f5ef1d2cd915306f13b425e596d22f547b69af/content/docs/sdk/wallet-modules/wallet-btc/guides/manage-accounts.mdx#L35-L40) `0'/0/0` recovered the original path and full address. The suffix is intentional. The error offered no working example. The lab uses a known index and verifies the returned path in full.

**Proposed check for Core.** Show the expected suffix in the error. Ask five first-time readers to retry using disposable accounts. Record how many restore the right address unaided on the next attempt. The target is five of five. No user test has been conducted.

## When a maintainer says a fix shipped

Record the merge, the published npm version and the integrator's retest separately. Check the release in a fresh directory, keeping the original lockfiles intact. Record pass, fail or unknown for each affected integration. The order above reflects potential impact on an account before visible setup errors. Frequency across teams is unknown.
