# PerroMart server

Express + PostgreSQL. Only the website talks to it, using a shared secret.

## Set up (once)

1. Copy `env.example` to `.env` and fill it in. `.env` is ignored by git.
2. `npm ci`
3. `npm run migrate` creates the tables.
4. `npm run seed` loads the website's current breeds, puppies and products.
5. `npm run create-admin -- you@example.com First Last` prints your password once.
   Run it again with the same email to reset a forgotten password.

Make the shared secret with:
`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`

## Host it (Render example)

- Root directory `server`, build command `npm ci`, start command `npm start`
- Environment: `DATABASE_URL`, `BACKEND_SERVICE_TOKEN`
- Then in Vercel set `BACKEND_API_URL` (the Render address) and the same `BACKEND_SERVICE_TOKEN`, and redeploy.

## What it does today

| Area | Endpoints |
| --- | --- |
| Website forms | `POST /newsletter/subscriptions`, `/contact-messages`, `/puppy-enquiries` |
| Staff sign-in | `POST /admin/auth/login`, `/logout`, `/change-password`, `GET /admin/auth/me` |
| Staff accounts | `GET`, `POST /admin/staff`, `PATCH /admin/staff/:id` |
| Enquiries | `GET /admin/enquiries`, `PATCH /admin/enquiries/:id` |
| Activity log | `GET /admin/activity` |

Staff requests send the sign-in token in the `X-Admin-Session` header.

## Not built yet

Catalogue, inventory, media uploads, orders and payments, customers, reviews,
content, reports, settings, customer accounts, and emailed password resets.
The website's admin sign-in screen is not connected to this server yet.

## Test

`TEST_DATABASE_URL=postgresql://user:pass@localhost/db npm test` (this database is wiped).
