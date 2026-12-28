# Will a wallet update reopen the same Bitcoin account?

A customer reinstalls a neobank app on a new phone. The wallet opens and shows a valid address. Is it the one the customer used before?

In this exercise, you’ll catch an app that ignores the requested account index. Then you’ll find out why testing just the first address can give you false confidence.

**Use only the bundled public Bitcoin testnet data.** Never enter a real backup, paste a private key into a coding assistant or send funds to the example addresses.

[Learn with your AI assistant](#learn-with-your-ai-assistant) · [Integration guide](ADOPT.md)

## 1. Set up the starter

Use Node.js 24 and npm. If you downloaded the starter ZIP, extract it and open the folder containing `package.json`. Skip the Git commands and run the install command below.

To start from GitHub, open a terminal and run the following commands.

```sh
git clone https://github.com/carraresi/wdk-recovery-lab.git
cd wdk-recovery-lab
```

Install the locked dependencies once.

```sh
npm ci --ignore-scripts --no-audit --no-fund
```

The install needs network access. The checks below use WDK locally. To try the idea without installing anything, open the [browser simulation](https://rodrigocarraresi.com/tether/WDK-Release-Check.html). It runs the comparison on fixed public data.

## 2. Catch the bad update

```sh
npm run check:recovery -- --changed
```

Expect `PATH_CHANGED at index 0` and exit code 1. That’s the failure you wanted to catch. The [demo script](../scripts/check-recovery.js) forces index 1 even when the app asks for 0.

| Request | Path we expect | Path the simulated update selects |
| --- | --- | --- |
| Index 0 | `m/84'/1'/0'/0/0` | `m/84'/1'/0'/0/1` |

The final number changes. Both choices produce valid Bitcoin testnet addresses. We compare the result with a reference we know is correct.

If you see `CHECK_UNAVAILABLE` or exit code 2, check your Node version, dependencies and command. You haven’t reproduced the simulated failure yet.

## 3. Try the same check with the requested index

```sh
npm run check:recovery
```

Expect `VERIFIED` and exit code 0. Removing the flag switches off the simulation. It leaves the files untouched.

The [adapter](../src/recovery-check/adapter.mjs) passes the requested index to `wdk.getAccount('bitcoin', index)`. The [check](../src/recovery-check/check.mjs) compares the network, path and full address at both indices against fixed public references. If you generate the expected values with the build you’re testing, the same bug can affect both sides.

## 4. Would forcing index 0 fix it?

Predict the result before running this command. It runs an existing test with a simulated response.

```sh
node --test --test-name-pattern="index zero hardcoded" tests/recovery-check.test.js
```

<details>
<summary>Check your prediction</summary>

Look for a passing test named `rejects index zero hardcoded`. The first request would match. The second would fail with `PATH_CHANGED at index 1`. The test passes because it correctly rejects the mistake.

</details>

### Learn with your AI assistant

Complete [step 1](#1-set-up-the-starter) first. Open the project folder in your editor and paste the prompt below into your coding assistant. You can start here even if you skipped steps 2–4. Read [AGENTS.md](../AGENTS.md) for the teaching and test instructions.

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

## 5. Use it in a release review

Follow the [integration guide](ADOPT.md) to connect the adapter to the recovery function your app actually calls. Run the same check against the current build and the candidate. Keep the references fixed. If only the candidate fails, hold the rollout and investigate the difference.

A match covers these two test cases. Test the complete restore on a replacement device separately.
