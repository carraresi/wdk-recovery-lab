# A one-hour recovery lab workshop

The lab compares synthetic data to a separately saved reference. A match depends on the reference being authentic and intact; it does not prove ownership or production readiness.

**What should an app say when a backup opens a different account?**

Ask the team to imagine replacing a phone and seeing an unfamiliar address. Have one engineer build a check that compares the restored account with the exercise reference. Ask a second developer to run it without help and explain what the user can try next.

Use Node.js 24 and synthetic data. Ask each team to reserve one developer who has never seen the demo for the last exercise. No production keys, cloud backups or live funds. The exercise covers a single account. It cannot establish ownership of assets or authorize a payment.

| Minutes | Facilitator | Participant output |
| --- | --- | --- |
| 0–5 | Ask what could go wrong after a restart. | Write a condition that should keep the agent paused. |
| 5–15 | Have the first developer run the README. Record any help. | Record the first complete local decision or the exact step where they stopped. |
| 15–25 | Compare two valid backups. | Identify which check catches the wrong account and why successful decryption is insufficient. |
| 25–35 | Simulate a release that changes the index. | Observe the expected failure, restore index zero and run the tests. |
| 35–50 | Give the new reader only the README. Stay silent as they check both valid copies. | Record whether the different account is rejected and the reference matches without help. |
| 50–60 | Discuss one real product decision. | Assign a pilot user, owner and date, or name the blocker preventing a pilot. |

If the whole team saw the demonstration, record guided practice. Recruit a fresh reader for a separate attempt. A timeout counts as unfinished. Record a team with no second developer as untested.

### Field record

With consent, record a team alias, app, SDK version, first failing step, elapsed time, help requested, result for each check, next owner and retest date. Never record secrets, addresses or account balances. Count each product once. A browser replay is useful for orientation. Only a local execution counts toward the workshop completion metric.

### Where to go next

An agent builder can guard a read-only statement after a restart. A fintech can test the restored account in its own app during a simulated phone change. For a partner clinic, bring the smallest reproduction and a version number. Present the case publicly only with the team's permission.
