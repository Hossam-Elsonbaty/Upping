# Storefront launch checks

## Local production smoke

The production build completed. Against the local production server and seeded API, `npm run smoke -- --base-url=http://localhost:3211` passed for Home, Shop, Cart, Checkout, Account and Sign in. Security header presence, noindex on the four private pages, store proxy response and browser console checks passed. The first attempt required installing a browser channel selection and trusting the local API certificate. Edge is the default smoke browser and `SMOKE_BROWSER_CHANNEL` can override it.

TypeScript passed. Production validation requires HTTPS URLs and the deployment secrets and rejects mock flags. See [LAUNCH_ENV.md](LAUNCH_ENV.md).

## Launch blockers and owner actions

- Verify production backend and dashboard separately. Their health, documentation, CORS, job-secret, demo-user, cookie and indexing checks remain unverified in this pass.
- The storefront smoke currently checks header presence and noindex metadata. It does not exercise authenticated cookie issuance or validate cookie attributes. Add a dedicated authentication fixture for that check.
- Opt-in order cancellation smoke is unavailable. The storefront contract has order placement and tracking but no cancellation operation. Request a restricted test-order cancellation endpoint from the backend owner before enabling this test.
- Backend owners need to provide the idempotent migration script with backup and rollback notes, production settings template, cron instructions and R2/email verification command. Verify development seeding, outbox, docs and routes are disabled in production.
- Dashboard owners need to verify security headers, noindex metadata and X-Robots-Tag on a separate domain.
- Configure real deployment origins, secrets, Turnstile keys and a Vercel region close to the API host. Verify against deployed URLs.

No backend or dashboard files were modified.
