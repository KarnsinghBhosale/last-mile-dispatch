# Code0 review and test evidence

Codex ran Frigga CodeZero 2.3.5 in OpenVSCode Server on a local Git checkout. The Files view located the implementation and the test suite. Toggling Inline Blame showed the local commit context for the checks under review. Git blame independently confirmed the three lines came from the same local baseline. GitHub has separate folder commits from the browser upload.

The review used local extension features. The repository was not indexed in a Frigga organisation and no suggestions came from Code0 chat. Codex wrote and ran the regression checks. The screenshots show the actual extension session.

## Pricing at the base weight

The comparison in [rateEngine.ts](../backend/src/services/rateEngine.ts) applies the additional charge only above the configured base weight. The existing rate tests covered 1.5 kg and a volumetric 4.8 kg, leaving the 2 kg boundary untested. A local prepaid shipment with a 10 cm cube isolates actual weight. At 2 kg the extra charge was zero. At 2.1 kg the expected surcharge was 0.1 × ₹12 = ₹1.20. The API returned ₹60 and ₹61.20 respectively.

![Code0 Files and Inline Blame at the pricing rule](PriceHistory.png)

## Courier authorization

In [orderController.ts](../backend/src/controllers/orderController.ts), the agent ID check precedes the transition rules. The test used a valid next status with a different courier so the role check could be tested separately from an invalid status. The second courier received HTTP 403 for both reading the shipment and attempting pickup. A direct Prisma count confirmed no new event and the customer still saw ASSIGNED.

![Code0 review of the assigned courier check](Ownership.png)

## Retrying a failed delivery

The reschedule handler validates the date, customer and shipment status. The extended test used a valid future date with a second customer, then tried a past date and invalid text as the owner. Responses were 403, 400 and 400. The history count stayed unchanged. With a valid future retry the saved date matched exactly, the old failure reason was cleared and the seeded courier was assigned again.

![Code0 review of rescheduling validation](Retry.png)

## Reproduce

Follow the [README setup](../README.md) using a dedicated seeded demo database. With the API running, execute `npm run test:api` and `npm run test:workflow` from backend. The [workflow suite](../backend/tests/workflow.mjs) passed all three tests on a local MongoDB replica set. It creates a sample shipment and simulated notifications.
