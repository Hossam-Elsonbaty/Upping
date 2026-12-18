# Storefront launch checks

## Local production smoke

The production build completed and `npm run smoke -- --base-url=http://localhost:3211` passed against the local production server and seeded API. Home, Shop, Cart, Checkout, Account and Sign in returned 200. Security header presence, noindex on four private pages, the store proxy and browser console checks passed. Edge is the default browser. Set `SMOKE_BROWSER_CHANNEL` to override it.

TypeScript passed after reconciling the concurrent configuration changes. The successful smoke run preceded removal of the launch environment validator. The repository history includes an explicit undo of that validator. Production startup validation remains a launch blocker.

## Launch blockers and owner actions

- Reinstate production environment validation and mock-mode prohibition when authorized.
- Verify production backend and dashboard separately. Their health, documentation, CORS, job-secret, demo-user, cookie and indexing checks remain unverified in this pass.
- Storefront smoke checks header presence and noindex metadata. Add an authenticated fixture to validate cookie attributes.
- Opt-in order cancellation smoke is unavailable. The storefront contract has order placement and tracking, but no cancellation operation. Request a restricted test-order cancellation endpoint from the backend owner.
- Backend owners need to provide the idempotent migration script with backup and rollback notes, production settings template, cron instructions and R2/email verification command. Verify development seeding, outbox, docs and routes are disabled in production.
- Dashboard owners need to verify security headers, noindex metadata and X-Robots-Tag on a separate domain.
- Configure real deployment origins, secrets, Turnstile keys and a Vercel region close to the API host. Verify against deployed URLs.

No backend or dashboard files were modified.
