# Integration journal

**24 December 2026 · Bitcoin recovery exercise · Rodrigo Carraresi**

If two backups open successfully, how can the application tell which one belongs to the account that was active before a restart? The lab derives one disposable testnet account in a separate process and compares the network, account path and full address with a saved reference. Three scenarios must pause the simulated agent. Only the original account can produce a local statement.

[Run the lab](../README.md) · [Reproduce the five SDK observations](REPRODUCE.md) · [Check the installation results](VERIFICATION.md)

## Original build

OpenAI Codex wrote and ran the sample with prior WDK research and context from [Clavis](https://github.com/carraresi/clavis/blob/aaec5e0649e90fba36f7ecdcbb1b94c6cb446284/payments/README.md#L17-L33). Rodrigo chose the product question and workshop design. The app runs without an AI model.

The timer began at 11:40:10 UTC in an empty directory on Debian 13. Node.js 24.24.0 and npm 11.21.3 were available. The initial npm cache listed no Tether packages. The first run followed the Bitcoin portion of the [Node quickstart](https://docs.wdk.tether.io/start-building/nodejs-bare-quickstart/), omitting the other chains and balance calls. Local probes used temporary data, including for configuration checks that returned a mainnet-format prefix.

| Elapsed | Evidence from the initial run |
| --- | --- |
| 0:45 | npm resolved Core 1.0.0-beta.24 and BTC 1.0.0-beta.19. |
| 1:04 | The first install took 11.182 seconds. The base wallet resolved to 1.0.0-beta.28. |
| 1:16 | The quickstart returned a bc1 prefix. Explicit testnet then returned tb1. Both probes recorded zero socket connections. |
| 2:14 | Repeated the network comparison with new inputs. Isolated the conflicting base versions in a second directory. |
| 3:18 | Tested the branch and release migration examples against the same package. |
| 4:08 | The first four command-line decisions passed. The index regression exercise then failed as intended and passed after restoring index zero. |
| 4:52 | TypeScript produced three diagnostics. A nested client descriptor compiled. |
| 5:38 | The first 16 tests passed. Review added two cases and strengthened the error and revocation checks. |
| 8:26 | A portable HTML page displayed four recorded results. |
| 9:49 | First successful browser run after resolving local tooling and connection issues. |
| 10:22 | The narrow layout put the action ahead of the checklist. |
| 12:25 | The original 18 tests passed on Node 24.24.0 and 22.16.0 after fresh installs. |
| 15:15 | The original package check finished, including a clean copy, the browser exercise and CLI. |

The initial clock includes package downloads, code generation, reading, retries, tests, documentation and waiting. Commands sometimes overlapped. This is wall time for one assisted build. It excludes prior research and subsequent revisions. It cannot establish how long a first-time developer would take.

## What slowed the first run

- The quickstart produced a plausible address immediately. Comparing the complete path and address exposed the network discrepancy. [The first finding](REPRODUCE.md#1-three-settings-two-accounts) separates the earlier upstream contribution, the branch documentation and the installed npm result.
- The font converter lacked Brotli support. The lab bundles licensed fonts locally.
- The browser launcher pointed to a missing executable. A separate Chromium installation and a shared local environment for the browser and server resolved the startup failures. The original automated checks ran the live desktop page and a narrow recorded replay. They covered no physical phones.
- A later review found a separate problem in the sample. Restarting its local server left an older tab comparing two sessions. A check for a stale tab belongs to the lab's own test suite. It is independent of the five SDK observations.

## Repeat the experiment

From the repository root, use Node.js 24 with npm. The initial install and the optional audit fixture need npm registry or cache access.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run demo
npm test
npm run audit:dx
```

To inspect the first account paths separately, run `node docs/probes/probe.mjs quickstart` and `node docs/probes/probe.mjs testnet`. Each invocation generates fresh data. For a comparison holding the input constant, use `node docs/probes/compare.mjs`.

The five observations reproduced on Node 24.24.0 and 22.16.0 with npm 11.21.3. On 22.16.0 two transitive Bare dependencies warned that they require Node 22.21 or later in the 22 line, or Node 24.9 or later. Use a current 24.x installation.

The next useful measurement is a [new participant's first unaided run](WORKSHOP.md). Record the first hesitation, any help, time to completion or abandonment, and both recovery decisions. Automated results cannot answer that question.
