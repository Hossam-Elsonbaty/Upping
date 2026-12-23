# Upping Storefront

A mobile-first Arabic and English storefront built with Next.js App Router and TypeScript.

## Run locally

1. Start the seeded backend over HTTPS with a local PostgreSQL 16+ database. Follow the backend's [local setup](../UppingBackend/README.md#run-locally).
2. Add `http://localhost:3000` and, for production-mode tests, `http://localhost:3100` to the backend's development `Http:AllowedOrigins`.
3. Install dependencies, copy the environment template, and start Next.js.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [the local storefront](http://localhost:3000). Arabic is the default locale. When Node does not trust the development HTTPS certificate, export the public certificate as PEM with `dotnet dev-certs https --export-path <path> --format PEM` and set `NODE_EXTRA_CA_CERTS` to that file before starting Next.js.

Set `NEXT_PUBLIC_MOCK_MODE=1` for an offline development session with the original storefront fixtures. Real mode is the default. Each mode uses separate cart storage.

## Environment

| Variable | Use |
| --- | --- |
| `API_URL` | Backend HTTPS origin. Next.js uses it for server fetches and the same-origin storefront rewrite. Set it at build and runtime. |
| `NEXT_PUBLIC_SITE_URL` | Storefront origin used by canonical URLs and structured data. |
| `NEXT_PUBLIC_APP_ENV` | Set to `staging` for noindex, a blocked sitemap and the Test environment ribbon. Set to `production` for normal indexing. Defaults to production behavior. |
| `NEXT_PUBLIC_MOCK_MODE` | Use `1` to enable fixtures or `0` to use the API. Set it before building. |
| `MEDIA_URL` | Public HTTPS origin for catalog and banner media on R2. Next.js adds it to image remote patterns and the Content Security Policy. |
| `PROXY_SHARED_SECRET` | Server-only secret matching the backend's `Http:ProxySharedSecret`. |
| `REVALIDATE_SECRET` | Server-only secret matching the backend's `Storefront:Secret`. Point the backend's `Storefront:Url` to the storefront's `/api/revalidate`. The backend sends the secret as a bearer token. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public Cloudflare Turnstile site key. Set it before building to enable challenges on sign-up, sign-in, password recovery, newsletters and guest orders. The widget loads when the visitor focuses, interacts with, or scrolls to a protected form. Leave the key blank for local development with Turnstile disabled in the API. |

Set these application variables in the storefront Vercel project under **Settings → Environment Variables** for each target environment. Set `NEXT_PUBLIC_APP_ENV` to `staging` for Preview or the custom staging environment and `production` for Production, then redeploy. The indexing controls do not provide access control. For Turnstile, configure the matching server-only `Turnstile:Secret` and the exact storefront HTTPS origin in the backend. The storefront sends the token in `X-Turnstile-Token`. The backend validates the hostname and action. [Cloudflare Turnstile configuration](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/)

The customer session uses the backend's first-party, HttpOnly cookie. Public catalog fetches use tagged revalidation. Account reads forward the customer cookie and bypass the shared cache. The bag stores product and variant IDs and quantities. The API calculates line totals, shipping, discounts, tax and the final COD total.

## Verify changes

- `npm run api:generate` regenerates the TypeScript contract from the sibling backend repository's `openapi/store.json`.
- `npm run api:check` fails when the checked-in types differ from that contract.
- `npm run lint` and `npm run typecheck` check source and types. Run `npx next typegen` first on a fresh checkout.
- `$env:NEXT_PUBLIC_MOCK_MODE='1'; npm test` runs the component and unit suite.
- `npm run test:e2e` starts the mock Playwright suite.
- For a production-mode real API run, build with `NEXT_PUBLIC_MOCK_MODE=0` and `API_URL` configured. Set `PLAYWRIGHT_REAL=1` and `PLAYWRIGHT_PRODUCTION=1`, then run `npm run test:e2e`. Use `PLAYWRIGHT_BASE_URL` to target an existing instance and `NEXT_DIST_DIR` to keep concurrent local builds separate. Set `STORE_EVIDENCE_DIR` to write the screenshot matrix to a chosen directory.
- Set `PLAYWRIGHT_REAL=1` and `PLAYWRIGHT_S2=1` to select the S2 browser suite. Point `STORE_OTP_API_URL` to the loopback API and set `STORE_OTP_MAILBOX` and `STORE_OTP_JOBS_SECRET` to its Development pickup directory and jobs secret. With local HTTPS, set `NODE_EXTRA_CA_CERTS` for the Playwright process as well. Use a fresh demo database for repeated order checks so test runs have available stock and rate-limit capacity.
- To check Turnstile token forwarding, build the local storefront with a public Turnstile test site key. Set `PLAYWRIGHT_REAL=1` and `PLAYWRIGHT_TURNSTILE=1`, then run Playwright against that build. The test supplies a browser widget fixture and sends the resulting requests to the local Development API.
- `tests/performance/store-mobile.mjs` runs three Lighthouse mobile measurements per page against the running production build. Pass the local Lighthouse package entry point and an output directory. Set `CHROME_PATH` for a specific Chromium executable. Set `STORE_PERFORMANCE_S2=1` to include the OTP routes and confirmation against the local seeded API.
