# Last-Mile Dispatch walkthrough

## A short demo

Open the app in three separate browser profiles to keep each sign-in independent. The quick login buttons load the seeded demo accounts. Click Sign In after selecting a role.

1. As Customer, quote a prepaid local parcel or use the inter-zone COD example in the README. Change a dimension to show that the quote clears. Calculate again, enter addresses and submit.
2. As Admin, filter by Assigned and locate the tracking number. Explain that the order stays pending when nobody is available. The dispatch board supports manual assignment.
3. As Agent (West), choose Picked Up and submit. Repeat for In Transit, Out for Delivery and Delivered. For the recovery path choose Failed with a reason before delivery.
4. Reopen the customer's tracking view. Show the timestamps and courier. For a failed parcel, choose a future date and explain that rescheduling immediately queues a new attempt.

## How to explain the implementation

**Where does the price come from?** The server calculates every quote and recalculates when creating an order. The client cannot choose the total. For 40 × 30 × 20 cm, the volumetric weight is 24,000 / 5,000 = 4.8 kg. This exceeds the actual 2 kg. The B2C charge is (₹60 + 2.8 × ₹12) × 1.3 + ₹15 = ₹136.68. The base fee, extra weight, zone multiplier and COD charge are independently configurable.

**How is an agent selected?** The service first looks for available agents in the pickup zone. If none qualify it checks other zones. It minimizes distance in kilometres plus five points per active order. Location is approximate because the pickup coordinates are fixed for this demo. At three active jobs the automatic assignment service marks the agent busy.

**Why keep tracking records separate?** Each event records a status, timestamp, actor and optional reason. Separate documents let the timeline grow independently. A compound index on order ID and timestamp supports history queries. Initial creation and ordinary status updates use nested writes for the associated event. Some other operations, including assignment, still use several writes.

**How is access controlled?** Login verifies a bcrypt password hash. The browser sends the signed token with requests. The API validates it and checks role and ownership. A customer cannot read another customer's order, and an agent cannot update someone else's delivery. Demo credentials are public, so keep the deployment isolated from real customers.

**How did you verify the database?** Inspect backend/tests/workflow.mjs. It reads the final order directly with Prisma and compares the tracking event count against the HTTP response. The seeded rate tests cover local prepaid and inter-zone COD quotes. The browser walkthrough covers all three roles. These checks ran against a local MongoDB replica set. Run them again using a dedicated Atlas demo database to verify your own setup.

**What would you improve next?** Make assignment conditional on the previous status, protect capacity checks in a transaction, and use a background worker for scheduled redelivery. Replace simulated coordinates with consent-based location data before offering real-time tracking.

## File guide

| Question | Start here |
| --- | --- |
| Where does navigation happen? | frontend/src/App.tsx and frontend/src/useDashboard.ts |
| How is each order form isolated? | frontend/src/components/StatusForm.tsx |
| How are API requests made? | frontend/src/utils/api.ts |
| How does a request reach business logic? | backend/src/routes/api.ts then backend/src/controllers |
| How are rates and agent scores calculated? | backend/src/services/rateEngine.ts and assignment.ts |
| Where are collections and indexes defined? | backend/prisma/schema.prisma |
