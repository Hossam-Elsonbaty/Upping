# Storefront launch environment

| Variable | Used by | Production | Example | Matching value |
| --- | --- | --- | --- | --- |
| API_URL | Server fetches and rewrites | Required | https://api.example.com | Backend public origin |
| NEXT_PUBLIC_SITE_URL | Canonicals, sitemap, robots | Required | https://shop.example.com | Backend allowed origins |
| MEDIA_URL | Image allowlist and CSP | Required | https://media.example.com | Backend media origin |
| PROXY_SHARED_SECRET | API proxy authentication | Required | example-proxy-secret-replace | Backend proxy secret |
| REVALIDATE_SECRET | Revalidation endpoint | Required | example-revalidation-secret-replace | Backend revalidation sender |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY | Browser challenge | Required | example-public-site-key | Backend Turnstile site configuration |
| NEXT_PUBLIC_APP_ENV | Search indexing, sitemap and staging ribbon | Optional, set explicitly per deployment | production | None |
| NEXT_PUBLIC_MOCK_MODE | Mock selection | Optional, 0 only | 0 | None |
| NODE_ENV | Runtime mode | Required, set by Next | production | None |
| NEXT_DIST_DIR | Build output directory | Optional | .next | None |
| VERCEL | Trusted ingress handling | Optional, managed by Vercel | 1 | None |
| SMOKE_BROWSER_CHANNEL | Browser smoke executable channel | Optional | msedge | None |
| SMOKE_BASE_URL | Smoke test fallback | Optional | https://shop.example.com | None |

Public variables are embedded during the build. Set them before building. Use distinct random secrets in deployment. Configure the Turnstile secret key on the backend and the matching public site key here. Configure backend CORS to allow the storefront and dashboard origins.

## Deployment

Choose a Vercel function region close to the API host and verify latency from that region. Configure the dashboard on a separate domain with its own noindex and security headers.

Run `npm run smoke -- --base-url=https://shop.example.com` with Microsoft Edge installed or the selected Playwright browser channel installed. The smoke command is read-only. Order creation and cancellation require a dedicated customer and backend-supported cancellation.

## Backend and dashboard handoff

Backend owners should verify production seeding and the development outbox are disabled, API documentation and development routes return 404, and job secrets and CORS are enforced. Supply migration backup and rollback instructions, a secret-free production settings template, job cron instructions and R2/email verification commands. Dashboard owners should verify noindex metadata, X-Robots-Tag and security headers on their separate domain.

## Staging deployments

Set `NEXT_PUBLIC_APP_ENV=staging` for the staging Vercel environment and
`NEXT_PUBLIC_APP_ENV=production` for Production. In the storefront project, open
**Settings → Environment Variables**, add the variable, select the appropriate
environment (Preview or a custom staging environment), and redeploy. Public
values are embedded at build time. Staging adds noindex metadata and headers,
disallows crawling in robots.txt, returns 404 for the sitemap, and displays a
Test environment ribbon. Production retains normal indexing and sitemap behavior.
An unset value uses production behavior. These controls do not restrict access.
