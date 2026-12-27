# WDK Recovery Lab

**How can a wallet app tell someone they’ve recovered the right account?**

Imagine replacing your phone. You open your backup and see an address you don’t recognize. You start to wonder whether you still have access to your money. That uncertainty makes recovery stressful.

Recovery Lab shows how an app can do the comparison for you. With Tether WDK and disposable Bitcoin accounts, you can test four recovery scenarios and decide what to tell the user in each one.

[Run locally](#run-the-lab) · [Teach the workshop](docs/WORKSHOP.md) · [Reproduce five SDK observations](docs/REPRODUCE.md) · [Changes in 1.0.1](CHANGELOG.md)

## What your team can test

Two valid backups open. Only one restores the account the app was using. Before the wallet process restarts, the app saves a trusted reference separately from the backup. After the restart it compares the network, account path and full address.

Start with **Another wallet**. The backup opens and the path matches, but the address differs. The simulated agent stays paused. Your app could tell the user, “This backup opens a different account. Try your original backup.”

Now try **Original backup**. All checks pass and the agent prepares a local statement. The other two cases show what happens when the app changes the account index or the backup is damaged. No funds move.

In a fintech workshop, I’d ask a second developer to run the four cases and write the next step a user should see after each result. For an agent, the same test decides when an automated task can resume.

## Run the lab

Use a current Node.js 24 release and npm. Start with the CLI. If you already extracted the source ZIP, enter the folder with `package.json` and skip the first two commands.

```sh
git clone https://github.com/carraresi/wdk-recovery-lab.git
cd wdk-recovery-lab
npm ci --ignore-scripts --no-audit --no-fund
npm run demo
```

Expect three pauses and one local statement. For the interactive exercise run `npm start`.

Open **http://127.0.0.1:4173/** in the same computer's browser. The first install fetches the locked packages. The lab works locally after that. No API keys, real recovery words, wallet extension, tokens, blockchain requests or cloud accounts are needed. Never use a real wallet in this exercise. Stop the server with Ctrl+C. Each new server session generates different test accounts.

If you restart the server with an old tab still open, the next check pauses the agent and offers **Reload lab**. The tab must use the new session’s reference.

To make a portable replay, run `npm run replay` and open `dist/WDK-Recovery-Lab.html` in a browser. The replay shows recorded results. Run the local server or CLI to test fresh accounts.

## A three-minute walkthrough

| Time | Try it | What to look for |
| --- | --- | --- |
| 0:00–0:30 | Open **Inspect saved reference**. | The app has a testnet address and a path. The original WDK process has already exited. |
| 0:30–1:10 | Select **Another wallet** and run the check. Expand **Compare wallet details**. | Authentication and path checks pass. The full addresses differ. Which result would a “backup opened” message have missed? |
| 1:10–1:45 | Choose **Changed index**. | The last path component moves from 0 to 1. The correct backup now opens a different account. |
| 1:45–2:05 | Try **Damaged copy**. | Authentication fails. The app starts no new wallet process. |
| 2:05–2:35 | Choose **Original backup**. | The complete address and path match. Only this attempt produces a simulated statement. |
| 2:35–3:00 | Select **Another wallet** again. | The previous approval cannot carry over. The agent pauses. |

## Follow the code

1. [Create a session](src/lab.js). Node generates two independent, disposable 32-byte seeds. Web Crypto seals them separately with AES-GCM, fresh IVs and the same temporary non-exportable key. A copy with one changed byte supplies the damaged case.
2. [Derive the reference](src/receipt.js). A fresh child process receives only disposable bytes on standard input. WDK registers Bitcoin with an explicit network, BIP and a client that refuses connections. The worker derives one public account, disposes of the account and manager, and exits. The coordinator keeps the public reference outside the backup.
3. [Restore in a new process](src/lab.js). After authenticated decryption, the coordinator passes the candidate to a new worker. It clears the mutable input buffers it owns when finished. The display shortens addresses. The decision uses the full values.
4. [Decide](src/policy.js). Require a saved reference, a valid receipt, the test network, the original path and the same full address. A successful statement contains only network, path and an address suffix. A failed check produces no statement.

The setup uses this WDK call inside the worker. The complete example includes cleanup and input handling.

```js
wdk = new WDK(seed)
wdk.registerWallet('bitcoin', WalletManagerBtc, {
  network: 'testnet', bip: 84, client
})
account = await wdk.getAccount('bitcoin', index)
const address = await account.getAddress()
```

## Turn it into a regression check

Run these separately. The first command **should exit 1**. This is the deliberate test of a release that accidentally changed the account index. The next command restores the correct index and should exit 0.

```sh
npm run regression -- --index=1
npm run regression -- --index=0
npm test
```

`npm test` runs the policy and integration tests. `npm run repeat` installs into a disposable directory with an empty npm cache, runs the CLI, tests, diagnostic probes and both regression checks, then removes its copy. It needs npm registry access. `npm run replay` replaces the local replay with a fresh recording containing public test data.

## Use it in a workshop

[Facilitator guide and measurement plan](docs/WORKSHOP.md)

**Agent developers** can put the decision immediately before a read-only task. Ask what should happen if the previous run passed but a fresh run cannot load the reference.

**Fintech teams** can map the same exercise to a phone replacement. Have a second engineer run both valid copies without help. Record where they stop and whether the wrong account is blocked. Before suggesting a pilot, agree on a target user, a date and an owner for the missing product behavior.

## Limits

This lab models a wallet-worker restart within one local session. The coordinator keeps the temporary encryption key in memory. Stopping the coordinator discards the session. There is no production key store, cloud restore, signing service, language model, balance query or transaction. One matching public account cannot establish account history, ownership of funds, or recovery of every wallet path. A real application must independently protect both the reference and the recovery key. Do not copy a lab decision into a production authorization system.

## Testing the SDK examples

After installing, run `npm run audit:dx`. It downloads an isolated, locked test fixture and checks five onboarding observations from 24 December 2026. A passing result means the observations were reproduced, including expected errors. The sample’s own tests run separately with `npm test`.

Read [the integration log](docs/INTEGRATION.md) for timings and [the reproduction guide](docs/REPRODUCE.md) for the controls, proposed fixes and retest criteria.

## Verification and credits

See the [clean-install test results](docs/VERIFICATION.md) for the four expected outcomes, the tool versions and the limits of the test.

Rodrigo Carraresi designed the exercise. OpenAI Codex implemented it with Node.js and WDK and ran the automated checks. The first four CLI cases passed after 4 min 08 s. The initial package check finished at 15 min 15 s, excluding prior research and later revisions. This is an independent educational project. Font licenses are in [public/fonts](public/fonts/).

[Contribute](CONTRIBUTING.md) · [Report a sensitive issue](SECURITY.md)
