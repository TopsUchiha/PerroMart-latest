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

## What it does

Staff requests send the sign-in token in `X-Admin-Session`; every route checks the role on the server.

| Area | Endpoints |
| --- | --- |
| Website | `POST /newsletter/subscriptions`, `/contact-messages`, `/puppy-enquiries`, `/orders`, `GET /catalog`, `GET /files/:id` |
| Sign-in | `/admin/auth/login`, `logout`, `me`, `change-password`, `password-reset`, `password-reset/confirm` |
| Staff and log | `/admin/staff`, `/admin/activity` |
| Catalogue | `/admin/breeds`, `puppies`, `categories`, `products` (list, create, `PATCH`, `DELETE`) |
| Stock | `/admin/inventory`, `products/:id/variants`, `variants/:id`, `variants/:id/stock` |
| Pictures | `/admin/media` (upload, edit, usage, replace everywhere, delete) |
| Sales | `/admin/orders`, `customers`, `subscribers` |
| Messages | `/admin/enquiries`, `contact-messages`, `reviews`, `notifications` |
| Website content | `/admin/content/:key` (save draft, publish), including social links |
| Reports | `/admin/reports/summary` |

Prices are whole cents. Uploads are PNG, JPEG or WebP up to 4 MB, stored in the database.

## Not included

- Taking payment (needs a Stripe or PayPal account). Orders are saved as "awaiting" payment.
- Shopper accounts (the website has no sign-in pages for them).
- The website does not read its catalogue from this server yet, and the admin screens are not connected to it.

## Test

`TEST_DATABASE_URL=postgresql://user:pass@localhost/db npm test` (this database is wiped).
