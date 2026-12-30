# Changelog

## 1.1.0 · Wallet recovery checks

- WDK Recovery Lab adds a JSON control and candidate report, a wallet bridge and a proposed Clavis pilot. The standalone Recovery Starter remains available.
- The comparator rejects malformed fields and suppresses exceptions from receipt getters. The playground hides stale comparisons after an edit.
- Added an MIT notice for project code. The WDK pins remain unchanged.

- All 50 tests passed on Node 22.24.0 and 24.22.3. The five onboarding observations reproduced on both runtimes. Clavis Wallet compatibility remains unverified.

- The release playground lets a reader repair three simulated app changes and download the check as one file. The verification notes distinguish browser fixtures from local SDK tests.
- A draft example shows wallet module authors how to compare account lookups by index and path.

- The Recovery Starter adds a fixed Bitcoin testnet check for two receiving addresses. Compare the current release with an update using the same inputs and expected results.
- A three-file test can call a team's own recovery function. The adapter guide includes an intentional failure and the steps to verify the correction.
- The workshop now ends with an integration inside the team's own test app. The interactive replay still uses the four recorded cases from December 2026.


## 1.0.1 · 24 December 2026

- A tab left open across a server restart now pauses the simulated agent, clears progress and asks for a reload. The page also checks that a successful result agrees with the displayed account.
- Added a restart regression test and an illustrated walkthrough. The CLI still pauses three cases and prepares one local statement.
- Added the integration journal and five reproducible Bitcoin onboarding checks. The checks preserve a dated npm baseline so maintainers can compare later releases.
- Reconciled the lockfiles across npm 10 and 11 after the first Node 22 CI run failed at install.
- Added contribution and private reporting guidance.

## 1.0.0 · 24 December 2026

- First public version. Four synthetic restore cases, an offline replay, a CLI regression exercise and an instructor guide.
