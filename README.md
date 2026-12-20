# Last-Mile Dispatch

Customers need to know what shipping costs and what happens after a failed delivery. This MERN app connects a shipping calculator, a dispatcher dashboard and an agent workflow through one tracking number.

[Watch the 24-second walkthrough](docs/LastMile-Demo.mp4) · [Implementation and test notes](docs/Walkthrough.md)

![Admin dispatch board](docs/Admin.png)

## Try a delivery

1. Use the **Customer** quick login and click **Sign In**. Open **Rate Calculator**. Enter pickup 400001 and destination 560001, two sample addresses, a 40 × 30 × 20 cm parcel weighing 2 kg, B2C and COD.
2. Check the ₹136.68 estimate and place the order. The volumetric weight is 4.8 kg. The engine applies the higher weight, the inter-zone multiplier and a ₹15 COD fee.
3. On a fresh seed, sign in as **Agent (West)**. Pick up the parcel, move it into transit and out for delivery. Mark it delivered or fail it with a reason.
4. As the customer, open **My Delivery Orders** to inspect history or reschedule a failed attempt. As **Admin**, filter shipments, assign agents manually, review simulated SMS, edit zones and configure rate cards.

![Customer order history](docs/Customer.png)

![Courier shift desk](docs/Agent.png)

![Delivery tracking and timeline](docs/Tracking.png)

## Architecture

React 19, Vite and Tailwind CSS render the three role-specific views. The TypeScript client sends JSON and a bearer token to Express 5 on Node.js. Express routes enforce authentication and roles, controllers validate requests, and services calculate charges, rank agents and record notifications. Prisma 5.22 connects the API to MongoDB Atlas.

| Folder | Responsibility |
| --- | --- |
| frontend/src | React screens, schematic map and API client |
| backend/src/routes and middleware | REST endpoints and JWT access checks |
| backend/src/controllers and services | Order lifecycle, pricing, assignment and notifications |
| backend/prisma | MongoDB schema, indexes and demo seed |
| backend/tests | HTTP workflow with direct database assertions |

The User, Zone, RateCard, Order, OrderTracking and SimulatedSMS collections use UUID strings in MongoDB's _id field. Prisma returns them as id, preserving the API's existing identifiers. The order and its first history entry are created in one nested write. Prisma manages relations in application code. Use db push for indexes and collections. The PostgreSQL migration files do not apply to MongoDB.

## Quick setup for your Atlas cluster

Use Node 24 and allow your computer's IP in Atlas. Change the database user password first. From the project root, run the following in a terminal. Skip the manual backend setup below if this succeeds.

```sh
cd backend
npm ci
npm run prisma:generate
npm run setup:atlas
npm run db:push
npm run seed
npm run dev
```

Enter the Atlas hostname only (for example cluster0.example.mongodb.net), then the database username. At the hidden prompt enter the database password without encoding. The helper targets lastmile_demo on the configured cluster. It pings the database before creating .env and never overwrites an existing file. Run the frontend in a second terminal as described in step 5 below. Never commit .env or backups.

## Manual alternative for any Atlas cluster

Use Node.js 24, npm and a dedicated demo database. The original PostgreSQL records are separate. This setup initializes MongoDB and does not copy existing data.

1. Create or select an Atlas cluster, grant a database user read/write access to lastmile_demo and allow the IP of the computer running the API. Copy the Drivers connection string.
2. From the extracted project root run

```sh
cd backend
npm ci
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

3. Put the generated value in JWT_SECRET in backend/.env. Set DATABASE_URL to your Atlas URI with the database name before the question mark. Percent-encode special characters in the username and password. Keep credentials out of Git and the frontend.

```dotenv
DATABASE_URL="mongodb+srv://USER:ENCODED_PASSWORD@CLUSTER.mongodb.net/lastmile_demo?retryWrites=true&w=majority"
JWT_SECRET="REPLACE_WITH_GENERATED_VALUE"
PORT=4000
```

4. In backend run

```sh
npm run db:check
npm run db:push
npm run seed
npm run dev
```

The seed creates missing demo users, four zones and two rate cards. Existing entries with matching unique keys are preserved. The login screen fills the demo credentials. Only seed a private demo environment.

5. Open another terminal in the project root and run

```sh
cd frontend
npm ci
npm run dev
```

Open [the app](http://localhost:5173) or the URL printed by Vite. [API health](http://localhost:4000/health) should return `{"status":"ok","database":"mongodb"}` after a database ping. If the API port changes, set VITE_API_URL in frontend/.env to the new URL ending in /api and restart Vite.

If startup fails, check the database name, database user, password encoding and allowed IP. For local MongoDB, use a replica set because Prisma uses transactions for nested writes. After schema edits run `npm run db:push` and restart the backend.

## Verification

Run in backend against a freshly seeded demo database with the API running and no real notification credentials. The workflow creates a delivered order and retains its history and simulated messages for inspection.

```sh
npm run test:api
npm run test:workflow
npm run build
```

Run `npm run build` and `npm run lint` separately in frontend. For the compiled API use `npm start` in backend after stopping the development server.

Both builds passed on Node 24. Local MongoDB 7 replica-set checks passed for schema push, repeated seeding, ₹60 and ₹136.68 quotes, login, denied access, invalid dimensions, assignment, rejected status jumps, failure, rescheduling, delivery and persisted tracking history. The workflow suite also covers zone creation, edits, deletion, duplicate rejection, bad prices, second-agent access and past reschedule dates. Atlas connectivity depends on your cluster configuration.

## Known limitations

- The quick logins include public demo credentials. Use synthetic data only. Remove demo accounts and restrict agent enrollment before a public deployment.
- Agent coordinates and SMS recipients are simulated. Email is skipped without credentials. The app records payment type and charges without taking payments.
- Rescheduling records the date and immediately requeues the order. It does not run a timed dispatch scheduler.
- Assignment and later status changes span multiple writes. Concurrent dispatchers can race. A production deployment should add conditional writes and transaction handling for these operations.

## AI development experience

Codex assisted with the MongoDB conversion, TypeScript refactoring and test design. Local verification covered the following work.

| Development task | Verification and outcome |
| --- | --- |
| Preserve identifiers during the database change | Queried the saved order by API identifier through Prisma and matched the delivery status and history count. |
| Refactor the React dashboard | Built and linted the frontend, signed in under all three roles and completed the delivery flow in Chromium. |
| Avoid stale estimates | Changed an input after receiving a quote. The old result disappeared, and restoring the dimensions and recalculating returned ₹136.68. |
| Validate status and rescheduling rules | Checked that another courier received HTTP 403 and that a past reschedule date returned HTTP 400 without changing the failed order. |

### Code0 development activities

Codex used Frigga’s Code0 extension (2.3.5) in OpenVSCode Server for a local review. The Files panel and Inline Blame connected the implementation to its local commit context. Codex designed and ran the additional tests independently. This work used the local extension tools without Frigga chat or team indexing.

| Activity | How Code0 helped | Independent check and outcome |
| --- | --- | --- |
| Check the shipping weight boundary | Opened the rate service from Files and inspected the base-weight comparison with Inline Blame. | Calculated the expected fees and checked the quote API. Prepaid local shipments cost ₹60 at 2 kg and ₹61.20 at 2.1 kg. |
| Test courier access | Used the repository tree to compare the order controller’s assignment check with workflow coverage. | A second courier received 403 on read and pickup. The database history count stayed unchanged. |
| Test delivery retries | Reviewed the date guard and customer check in the controller alongside the existing retry test. | Invalid and unauthorized retries left history unchanged. A valid retry saved the requested date, cleared the failure reason and reassigned the order. |

See the [Code0 screenshots and verification notes](docs/Code0.md) and [the regression tests](backend/tests/workflow.mjs).
