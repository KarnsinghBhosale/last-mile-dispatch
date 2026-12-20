# Code0 activity worksheet

Open the project in VS Code with [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0). Work on three to five real tasks. Keep .env, passwords and tokens out of prompts. These activities are proposed follow-up work. The existing Codex tests do not count as Code0 sessions.

| Prompt to try | Independent check |
| --- | --- |
| Review rateEngine.ts and suggest a test at exactly the B2C base weight. | For a 10 cm cube weighing 2 kg, prepaid, 400001 to 400002, confirm ₹60 with zero extra weight charge. Add a separate 2.1 kg case and expect ₹61.20. |
| Inspect StatusForm.tsx for a way to prevent duplicate clicks on a slow network. Explain whether a change is necessary. | Throttle the browser network, submit once and try a second click before the response. Count PUT requests and tracking entries. |
| Inspect schema.prisma and explain the tracking history index. | Compare its field order with the query in getOrderById and the index list in the Atlas collection. |
| Review the customer screens and suggest a clearer empty state. | Sign up as a new customer with no orders, test the action and run the frontend build. |

For each completed session, add one row to the README with the task, Code0 suggestion, what you accepted or rejected and why, the exact check you performed, and its result. Replace the pending statement after completing at least three sessions.
