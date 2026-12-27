# Contributing to Recovery Starter

Start with the [local exercise](README.md#run-the-check). A useful change makes a wrong recovery easier to detect, a confusing step easier to teach, or a result easier to reproduce.

## Report a problem

Use the [issue form](https://github.com/carraresi/wdk-recovery-lab/issues/new?template=reproduction.md) for ordinary bugs or documentation. Include the commit, Node version, whether you used the local lab or replay, the first step that failed and the expected and observed decisions. Use disposable data. Follow the [private reporting guidance](SECURITY.md) for sensitive issues.

## Propose a change

1. Reproduce the problem from a clean checkout. For a behavior change, add a focused failing test and show its outcome after the fix.
2. Run `npm test`, `npm run demo` and `npm run replay`. For SDK or documentation changes, also run `npm run audit:dx` and explain any change to the [recorded baseline](docs/REPRODUCE.md).
3. For interface changes, test each case in the browser. Check both keyboard and pointer input. Repeat the old-tab test in [verification](docs/VERIFICATION.md).
4. Open a focused pull request with the observed behavior, its impact on a learner, the checks you ran and anything you could not verify. Keep generated replays and local logs out of the commit.

An upstream fix needs a package version, a successful rerun on that version and a separate confirmation from any affected integrator. Record unknowns explicitly.
