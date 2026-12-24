# A one-hour WDK workshop

**Can a second developer test a wallet restart without help?**

Use the local lab in pairs with Node.js 24 and synthetic data. No production keys, cloud backups or live funds. The exercise covers a single account. It cannot establish ownership of assets or authorize a payment.

| Minutes | Facilitator | Participant output |
| --- | --- | --- |
| 0–5 | Ask what could go wrong after a restart. | Write a condition that should keep the agent paused. |
| 5–15 | Let each pair run the README. Time requests for help. | Record the first complete local decision or the exact step where the pair stopped. |
| 15–25 | Compare two valid backups. | Identify which check catches the wrong account and why successful decryption is insufficient. |
| 25–35 | Simulate a release that changes the index. | Observe the expected failure, restore index zero and run the tests. |
| 35–50 | A second engineer tries both valid copies with the guide only. | Record whether the wrong account is rejected and the original is accepted without help. |
| 50–60 | Discuss one real product decision. | Assign a pilot user, owner and date, or name the blocker preventing a pilot. |

### Field record

With consent, record a team alias, app, SDK version, first failing step, elapsed time, help requested, result for each check, next owner and retest date. Never record secrets, addresses or account balances. Count each product once. A browser replay is useful for orientation. Only a local execution counts toward the workshop completion metric.

### Where to go next

An agent builder can guard a read-only statement after a restart. A fintech can test the restored account in its own app during a simulated phone change. For a partner clinic, bring the smallest reproduction and a version number. Present the case publicly only with the team's permission.
