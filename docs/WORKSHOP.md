# Will an app update reopen the right account?

Bring a test build and a teammate who can try the instructions independently. Use Node.js 24 and the public Bitcoin test fixtures. Agree on the supported path before the workshop. Teams on other networks should bring their own independently verified public fixtures and a network-specific adapter.

| Time | Exercise | Evidence |
| --- | --- | --- |
| 0–5 min | Describe the last wallet update that worried your team. | Write down the release decision and its owner. |
| 5–15 min | Follow the [tutorial](../README.md). Run the changed settings first. | Record the first failure, elapsed time and any help. |
| 15–25 min | Restore the expected index and check both addresses. | Show the failing and passing results. Explain what each tells you. |
| 25–45 min | Connect the [three files](ADOPT.md) to your application. | Run the check against your own build or identify the first missing dependency. |
| 45–55 min | Ask a second engineer to try without coaching. | Record independent completion, assistance, unfinished or untested. |
| 55–60 min | Pick the feature a user will try and agree on a date. | Name the pilot owner, user group and next step. |

If no second engineer is available, schedule a fresh attempt. Keep unfinished teams in the denominator. A replay only introduces the problem. A passing starter check verifies the example. A Fast Track demo requires a working WDK feature in the team's own test app. A pilot requires an intended user to try that feature.

For the rest of the week, offer two 45-minute mentoring sessions per company. Ask for Friday's demo and review blockers with Engineering. With consent, track company, referral source, app, module version, first failing step, time, help, next action and date. Do not collect seeds, wallet addresses or balances.

Follow up after 30 days to ask whether the team kept the check. Confirm a first production launch separately and check current use at 30 and 90 days after launch. Obtain separate permission for any public story.
