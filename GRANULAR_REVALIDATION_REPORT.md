# Granular revalidation verification

## Result

The backend global tag is `products`. The storefront maps it to the internal
`catalog` cache tag. Product and related-card data use
`product:{slug}`, review data uses `reviews:{slug}`, listing and taxonomy data use
`catalog`, and the cursor sitemap uses `sitemap`. Related cards resolve through
their own product caches so changed prices also refresh wherever a card appears.

The protected endpoint validates tags and expires them on demand. A catalog
event without a product tag also expires the shared detail tag for global
changes such as stock or offers.

## Local production verification

Backend revision `bc3362b` was run against an isolated PostgreSQL database seeded
with 5,000 synthetic products. No backend or dashboard files were edited.
The production storefront was built with webpack and locally cached Google
font files because outbound font downloads were unavailable.

Two independent runs changed one price as Owner and published a new customer
review through the admin API. Results below measure from completion of the
mutation request to observation on the storefront, with the local job tick
available to drain queued callbacks.

| Target | Price observed | Review observed | Unrelated controls |
| --- | --- | --- | --- |
| scale-test-product-000001 | 3,234 ms total test elapsed (not isolated price latency) | Visible | 000002, 000003 |
| scale-test-product-000004 | 1,001 ms | 757 ms | 000006, 000007 |

The second run asserts the updated product JSON-LD price, search card and quote.
The trace recorded only the target product detail and related endpoint on price
change, plus catalog and sitemap fetches. Publishing a review additionally
fetched the target's reviews. Neither run fetched the control product details
or their reviews. Catalog fetches include shared navigation data. The sitemap
is fetched in cursor pages after a sitemap invalidation.

## Hidden brand

The backend's brands and filters responses contained no Unbranded entry
(four public brands). A local fixture assigned the reserved brand to
`daily-gel-cleanser`. English and Arabic product HTML contained no reserved
brand name. The storefront also filters the reserved brand from suggestions,
brand lists and filter data.

The raw backend product response still included the reserved brand on that
fixture. The storefront suppresses it before rendering. If the brand must be
absent from every public API response, the backend should return a nullable
brand or omit the reserved taxonomy from product DTOs.

## Limitations

A single callback containing both a global catalog change and a product change
cannot distinguish the global change from an ordinary product event using the
current tags. The 60-second data cache TTL limits stale detail data in that
case. For immediate global invalidation in mixed batches, the backend should
send an explicit global detail tag and the storefront should accept it.

## Reproduction

Run `scripts/catalog-granular.mjs` against an isolated local seeded database
and production storefront with the `catalog-fetch-trace.cjs` Node preload.
Set API_URL, STOREFRONT_URL, STORE_FETCH_TRACE_FILE, OWNER_PASSWORD,
CUSTOMER_PASSWORD and ALLOW_LOCAL_SCALE_MUTATIONS=1. Use GRANULAR_OFFSET to
select unused fixtures on repeat runs. The test changes prices and publishes
a review, so use a disposable database. Assign the reserved brand to the
`daily-gel-cleanser` fixture to exercise the product-page suppression.
