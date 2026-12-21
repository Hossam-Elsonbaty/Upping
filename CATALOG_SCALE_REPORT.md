# Catalog scale verification

The documented Development command `dotnet run --project Upping.Api -- --seed-large 5000` completed and created 5,000 synthetic published products. No backend or dashboard source files were edited.

## Production storefront

The production build, TypeScript, lint and all 30 existing unit tests passed. Unit tests require `NEXT_PUBLIC_MOCK_MODE=1`. The production build succeeded. Product routes and the sitemap are dynamic and no product pages were pre-rendered. The sitemap contains 10,008 URLs, below the 50,000 URL limit, so it remains a single sitemap. Slugs are cached, and catalog invalidation clears that cache. Sitemap fetching uses bounded concurrency.

Shop pagination now requests one 24-item page at a time. Shop product links avoid eager prefetch. The revalidation endpoint accepts the backend's `catalog` and `content` tags and maps them to storefront cache tags. An authorized simulated callback returned 200 and an invalid secret returned 401.

## Mobile Lighthouse

Production build, median of three runs per route. Results use a local API and local browser, with warm caches during repeated runs.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 94 | 100 | 100 | 100 | 2,077 ms | 0 | 264 ms |
| Shop | 97 | 100 | 100 | 100 | 1,071 ms | 0 | 208 ms |
| Product | 97 | 100 | 100 | 92 | 934 ms | 0 | 183 ms |
| Search | 96 | 100 | 100 | 100 | 1,071 ms | 0 | 222 ms |

Axe found zero violations across 16 checks covering four pages at 360, 390, 768 and 1280 px. All 16 overflow checks passed. Home category links and review controls needed accessibility fixes.

## Latency

Direct local HTTPS API, five sequential samples per endpoint. These timings include response body parsing.

| Endpoint | Median | Maximum |
| --- | ---: | ---: |
| Products, page 1 | 883 ms | 1,499 ms |
| Products, page 200 | 901 ms | 1,436 ms |
| Search suggestions | 2,496 ms | 6,692 ms |
| Filters | 2,423 ms | 3,663 ms |
| Categories | 255 ms | 257 ms |

Shop-to-product click-to-heading timings were 584, 1,115, 1,080, 1,043 and 1,055 ms. Median 1,055 ms.

## Visibility, prices and privacy

An unknown product returned 404 from the API and storefront. The first product appeared in the sitemap and its JSON-LD price matched the selected API variant at EGP 101. The formatter was unchanged.

The seed contains no in-stock products. A quote for the sample returned 409 `OUT_OF_STOCK`, so successful cart and checkout totals could not be verified. The seed does not provide unpublished or missing-website-price fixtures, so those exact 404 cases remain unverified.

The privacy scan failed. Public product responses contain `variants[].sku`. An audited server instance with `STORE_PRIVACY_AUDIT=1` rejected a product response with the same finding. The normal storefront does not enable this diagnostic failure mode.

No actual bulk price mutation was made. The authenticated callback was tested, but the one-minute freshness guarantee after a real price change remains unverified. The backend's scheduled delivery and retry configuration also need verification in deployment.

## Backend API changes requested

- Remove SKU and other internal inventory or pricing fields from public store DTOs, including variants and suggestions.
- Apply the active website-list price predicate consistently to publication, detail, lookup, search, category counts and filters. Return 404 when no eligible website price exists.
- Move suggestion limits, filter aggregates, price filtering and related-product limits into database queries. The inspected implementation materializes catalog data before limiting several of these responses.
- Provide a compact paginated sitemap endpoint returning slugs and modification timestamps. Separate price invalidation from visibility and content invalidation to avoid regenerating sitemap data on price-only changes.
- Provide isolated development fixtures for stocked, unpublished, unpriced and offline products, plus an authorized bulk-price test path and reliable post-commit revalidation delivery.

## Reproduction

Run the production storefront with a development API and its matching revalidation secret. Set `STOREFRONT_URL` and `API_URL` to the local origins. Trust the development certificate using `NODE_EXTRA_CA_CERTS`.

- `npm run audit:catalog` runs latency, axe, overflow, navigation and mobile Lighthouse checks.
- `npm run audit:catalog-privacy` scans public JSON and currently exits with an error on SKU exposure. Set `STORE_PRIVACY_AUDIT=1` on a separate local production instance to check server fetches.
- `npm run audit:catalog-contract` checks price, sitemap, missing products, quote and callback. Set `REVALIDATE_SECRET` to the local server's secret. The quote check currently fails with the unstocked seed.

Raw measurements are in [test-results/catalog-scale/results.json](test-results/catalog-scale/results.json).

