# Storefront launch checks

## Verification

The restored production build and TypeScript passed. A production build with NEXT_PUBLIC_MOCK_MODE=1 failed with the expected clear error. The final restored production build passed local smoke on port 3212. Checks passed Home, Shop, Cart, Checkout, Account and Sign in, security header presence, private-page noindex, API proxy and browser console checks. The final build smoke result is recorded below.

## Remaining launch blockers

- Authenticated cookie attributes need a dedicated smoke fixture.
- Opt-in order cancellation smoke needs a restricted backend cancellation operation. The storefront contract currently supports placement and tracking.
- Backend owners must verify production health, docs 404, job-secret rejection, CORS, absence of demo users and development routes, and disabled outbox. Request migration backup and rollback notes, production settings, cron instructions and R2/email verification.
- Dashboard owners must verify security headers and noindex metadata and X-Robots-Tag on their separate domain.
- Configure real deployment origins, secrets and Turnstile keys. Choose a Vercel region close to the API host and verify deployed URLs.

No backend or dashboard files were modified.