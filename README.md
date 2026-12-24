# WDK Recovery Lab

**Can an agent tell when a valid backup opens the wrong wallet?**

Two test backups open. Only one restores the Bitcoin account the agent was using. Run four local checks with Tether WDK. Three pause the agent. Only the original account lets it prepare a simulated statement.

[Run locally](#run-the-lab) · [Teach the workshop](docs/WORKSHOP.md) · [Reproduce five SDK observations](docs/REPRODUCE.md) · [Changes in 1.0.1](CHANGELOG.md)

![Another wallet opens. The network and path match, the address differs and the agent stays paused.](docs/images/recovery-lab.png)

## Why I built it

In a [fictional exercise I designed for Clavis](https://github.com/carraresi/clavis/blob/175f7d7cf5d8c26faeedf3115a6b3fbe1d278626/web/locales/wallet-en.js#L44-L55), Marina recovers the right account and still needs help choosing an app. In this lab someone can follow every step unaided and open the wrong account. I want to test both outcomes. Did we restore the right account? Could the next developer check it without us?

[Earlier Clavis work](https://github.com/carraresi/clavis/blob/aaec5e0649e90fba36f7ecdcbb1b94c6cb446284/payments/README.md#L9-L33) explored recovery across processes and a different valid wallet. I turned those ideas into a Bitcoin exercise with four cases, an agent decision and a workshop. At Ledger I led a team helping partners integrate with hardware wallets and Ledger Live. At Google we paired startups with technical mentors. Here, the mentor’s last job is to step away.

[Shiga’s team](https://wdk.tether.io/blog/shiga-enta-pulse-wdk-interview) described recovery as its hardest design problem. The [WDK recovery guide](https://docs.wdk.tether.io/tools/backup-cloud/usage/) leaves identity validation to the application. This lab uses a local test fixture and never calls the cloud backup service.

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

Rodrigo Carraresi designed this workshop based on his experience with Clavis, Ledger and Google. OpenAI Codex implemented the sample and ran the automated checks. This is an independent educational project. Font licenses are in [public/fonts](public/fonts/).

[Contribute](CONTRIBUTING.md) · [Report a sensitive issue](SECURITY.md)
