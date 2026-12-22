# Catalog scale verification

## Result

Passed locally against backend commit `c14958b` and a fresh isolated PostgreSQL 17 database. The documented seed created 5,000 synthetic products alongside 24 demo products. The public API exposed 4,654 synthetic products and 24 demo products. The remaining 346 synthetic products were unpublished or lacked a website price.

The backend pull was already up to date. The existing backend working tree contained a modified `.github/workflows/ci.yml` before verification. It was left untouched. No backend or dashboard source files were edited.

## Visibility and privacy

- `node scripts/catalog-visibility.mjs` checked all 4,678 public products across 98 pages. Every public product had a finite price and appeared in the 9,364-URL sitemap.
- `node scripts/catalog-live-fixtures.mjs` checked the Owner grid against the sitemap, the scale category and filter counts against the public total of 4,654, and three unpublished plus three unpriced direct URLs. Both API and storefront returned 404 for those samples. Search and suggestions omitted them.
- The generated OpenAPI response allowlist permits public SKU. Cost, tier prices, stock quantities, import data and unknown fields fail the scan. The full catalog, browser responses, audited server fetches and live checkout responses passed.
- `npm run test:privacy` passed 10 tests.

## Checkout and prices

The stocked quote returned 200. A guest order succeeded and was cancelled with restocking. An out-of-stock quote returned 409 `OUT_OF_STOCK`. The browser verified a sale price of EGP 116.80 in JSON-LD and a selected multi-variant price of EGP 119 in the cart quote. Cart and checkout totals both matched the API at EGP 139.

The Owner changed one price and then three prices using the admin bulk endpoint. Previously cached Product, Shop and Search pages and the cart quote showed the new prices. The single update was observed in 835 ms. The three bulk observations completed by 1,221 ms. The test explicitly ran the backend job immediately after each change. A deployed one-minute cron can add scheduling delay, so a strict end-to-end 60-second guarantee remains unproven.

Local server-side fetch tracing recorded 6 API requests for the single change and 14 for the three-product change across the visited pages. A repeat visit made zero server-side API requests. These counts exclude browser proxy requests, the admin calls and the job request. Vercel usage was not measured.

## Mobile Lighthouse

Production build, mobile preset, median of three runs per page. Product used a synthetic product. Caches were warm during repeated runs.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 97 | 100 | 100 | 100 | 1,077 ms | 0 | 202 ms |
| Shop | 94 | 100 | 100 | 100 | 1,075 ms | 0 | 284 ms |
| Product | 99 | 100 | 100 | 100 | 944 ms | 0 | 121 ms |
| Search | 95 | 100 | 100 | 100 | 1,071 ms | 0 | 264 ms |

The previous no-banner reproduction identified a lazy product-card image as LCP. The first card now receives priority when banners are absent. On the new seed the eager banner image was LCP. A diagnostic showed roughly 118 ms TTFB, 100 ms resource delay, 36 ms resource transfer and 1,059 ms render delay. Home now streams its tagged catalog sections and reviews independently of the hero. The different seed and database limit direct comparison with the earlier 2,077 ms run.

Product's previous 92 SEO score failed `meta-description` because seeded descriptions were empty. Metadata now uses a localized product-name fallback. Product SEO scored 100.

Axe and overflow checks passed at 360, 390, 768 and 1280 px for four English routes, 16 checks each. Arabic RTL passed eight additional checks at 390 and 1280 px.

## API and navigation latency

Five sequential direct HTTPS API requests, including JSON parsing.

| Endpoint | Median | Maximum |
| --- | ---: | ---: |
| Products page 1 | 5 ms | 6 ms |
| Products page 200 | 5 ms | 32 ms |
| Search suggestions | 2 ms | 50 ms |
| Filters | 2 ms | 45 ms |
| Categories | 1 ms | 2 ms |

Page 200 is beyond this catalog's final page. A separate populated page 90 check measured 4 ms median, 95 ms maximum. Shop-to-product click-to-heading median was 1,064 ms across five samples.

## Remaining backend improvements

No functional API change was needed for the tested flows. For production efficiency and a strict freshness target, request:

- Confirm job dispatch and retry latency in deployment. Immediate post-commit delivery or a shorter dispatch interval would leave headroom within 60 seconds.
- Separate review and visibility/slug invalidation from price changes. Current product invalidation also refreshes reviews and related data. Visibility and slug changes need their own reliable signal before sitemap caches can be independent.
- Offer a compact paginated sitemap response if the catalog grows. The current cold sitemap uses 98 list pages and is cached.

## Verification

The production build, TypeScript, lint, generated-contract check, 30 mock-mode unit tests and 10 privacy unit tests passed. Browser checks used the local production build and an isolated API. No full rebuild occurred between price changes and observations.

`npm run audit:catalog` runs the browser and Lighthouse suite. `npm run audit:catalog-privacy` scans browser responses. Set `STORE_PRIVACY_AUDIT=1` on a separate server for server-side checks. `scripts/catalog-live-fixtures.mjs` requires an isolated local database, `ALLOW_LOCAL_SCALE_MUTATIONS=1`, `OWNER_PASSWORD`, `API_URL`, `STOREFRONT_URL` and the optional trace file. It creates and cancels a test order and changes fixture prices. `scripts/catalog-cart-ui.mjs` checks sale and variant pricing in the browser.

Raw Lighthouse and accessibility results are in the ignored `test-results/catalog-scale/results.json`.

