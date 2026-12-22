import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const api = process.env.API_URL;
const base = process.env.STOREFRONT_URL;
const trace = process.env.STORE_FETCH_TRACE_FILE;
for (const url of [api, base]) {
  if (!url || !["localhost", "127.0.0.1"].includes(new URL(url).hostname))
    throw new Error("Use local isolated verification URLs");
}
if (process.env.ALLOW_LOCAL_SCALE_MUTATIONS !== "1" || !trace ||
    !process.env.OWNER_PASSWORD || !process.env.CUSTOMER_PASSWORD)
  throw new Error("Enable isolated local mutations and provide trace and test credentials");

async function json(url, method = "GET", body, cookie) {
  const r = await fetch(url, { method, headers: {
    Origin: api, ...(cookie ? { Cookie: cookie } : {}),
    ...(body ? { "Content-Type": "application/json" } : {}),
  }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Error(method + " " + new URL(url).pathname + ": " + r.status + " " + JSON.stringify(data));
  return { data, cookie: r.headers.getSetCookie().map(c => c.split(";")[0]).join("; ") };
}
const store = (p, m, b, c) => json(api + "/api/store/v1" + p, m, b, c);
const admin = (p, m, b, c) => json(api + "/api/admin/v1" + p, m, b, c);
async function html(path) {
  const r = await fetch(base + path);
  assert.equal(r.status, 200, path);
  return r.text();
}
async function records() {
  return (await readFile(trace, "utf8").catch(() => "")).trim().split("\n").filter(Boolean).map(JSON.parse);
}
async function tick() {
  const r = await fetch(api + "/internal/jobs/tick", { method: "POST",
    headers: { Origin: api, "X-Upping-Jobs-Secret": "local-test-jobs-000000000000000000000000000000" } });
  assert.equal(r.status, 200, "job tick");
}
const owner = (await admin("/auth/login", "POST", { email: "owner@upping.test", password: process.env.OWNER_PASSWORD })).cookie;
const customer = (await store("/auth/login", "POST", { email: "customer@upping.test", password: process.env.CUSTOMER_PASSWORD })).cookie;
assert.ok(owner && customer);
const page = (await store("/products?category=scale-test&limit=48&inStock=true")).data.items;
const offset = Number(process.env.GRANULAR_OFFSET || 0);
const candidates = page.filter(p => p.variants.length === 1 && !p.compareAtPrice).slice(offset, offset + 3);
assert.equal(candidates.length, 3);
const [target, control, other] = candidates;
const paths = candidates.map(p => "/en/product/" + p.slug);
async function visit() {
  const pages = [];
  for (const path of paths) pages.push(await html(path));
  await html("/en/shop?category=scale-test");
  await html("/sitemap.xml");
  return pages;
}
await tick();
await visit();
await visit();
const before = (await records()).length;
const fresh = (await admin("/products/bulk?search=" + encodeURIComponent(target.name.en), "GET", undefined, owner)).data.items
  .find(r => r.variantId === target.variants[0].id);
assert.ok(fresh);
const price = Math.round((fresh.price + 7.25) * 100) / 100;
await admin("/products/bulk", "PATCH", [{ variantId: fresh.variantId, rowVersion: fresh.rowVersion,
  nameAr: null, nameEn: null, costPrice: null, price, tiers: null }], owner);
const started = Date.now();
let pages, observed;
do {
  await tick();
  pages = await visit();
  observed = [...pages[0].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => JSON.parse(m[1])).find(x => x["@type"] === "Product")?.offers?.price;
  if (observed === price) break;
  await new Promise(r => setTimeout(r, 500));
} while (Date.now() - started < 60000);
assert.equal(observed, price, "updated product price");
const priceRefreshMs = Date.now() - started;
const priceTrace = (await records()).slice(before);
const quote = (await store("/checkout/quote", "POST", { items: [{ variantId: target.variants[0].id, quantity: 1 }], promoCode: null })).data;
assert.equal(quote.items?.[0]?.unitPrice ?? quote.lines?.[0]?.unitPrice, price);
const list = (await store("/products?q=" + encodeURIComponent(target.name.en))).data.items;
assert.equal(list.find(p => p.slug === target.slug)?.price, price);
const searchPage = await html("/en/shop?q=" + encodeURIComponent(target.name.en));
const formatted = new Intl.NumberFormat("en-EG", { numberingSystem: "latn",
  minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  maximumFractionDigits: Number.isInteger(price) ? 0 : 2 }).format(price);
assert.ok([...searchPage.matchAll(/<article\b[\s\S]*?<\/article>/g)]
  .some(m => m[0].includes("/product/" + target.slug) && m[0].includes(">" + formatted + "</bdi>")),
  "search result card shows updated price");

const reviewBefore = (await records()).length;
const title = "Scoped review " + randomUUID();
const review = (await store("/products/" + target.slug + "/reviews", "POST", { rating: 5, title, body: "Local scoped cache verification." }, customer)).data;
assert.ok(review.id, "review id");
await admin("/reviews/status", "PATCH", { ids: [review.id], status: "published" }, owner);
const reviewStarted = Date.now();
let reviewVisible = false;
do {
  await tick();
  pages = await visit();
  reviewVisible = pages[0].includes(title);
  if (reviewVisible) break;
  await new Promise(r => setTimeout(r, 500));
} while (Date.now() - reviewStarted < 60000);
assert.ok(reviewVisible, "published review appears on product page");
const reviewRefreshMs = Date.now() - reviewStarted;
const reviewTrace = (await records()).slice(reviewBefore);
function assertScoped(rows) {
  for (const p of [control, other]) {
    const prefix = "/api/store/v1/products/" + p.slug;
    assert.ok(!rows.some(r => r.path === prefix || r.path === prefix + "/reviews"),
      "Unrelated product cache evicted: " + p.slug);
  }
}
assertScoped(priceTrace);
assertScoped(reviewTrace);
assert.ok(priceTrace.some(r => r.path === "/api/store/v1/products/" + target.slug), "target detail refetched");
assert.ok(reviewTrace.some(r => r.path === "/api/store/v1/products/" + target.slug + "/reviews"), "target reviews refetched");
const filters = (await store("/filters")).data;
const brands = (await store("/brands")).data;
const hiddenBrand = b => b?.slug?.toLowerCase() === "unbranded" || b?.name?.en?.toLowerCase() === "unbranded" || b?.name?.ar === "بدون علامة تجارية";
assert.ok(!filters.brands.some(hiddenBrand) && !brands.some(hiddenBrand), "reserved brand in filters");
const raw = (await store("/products/daily-gel-cleanser")).data;
const productHtml = await html("/en/product/daily-gel-cleanser");
const arabicHtml = await html("/ar/product/daily-gel-cleanser");
assert.ok(!/unbranded|بدون علامة تجارية/i.test(productHtml + arabicHtml), "reserved brand on product page");
console.log(JSON.stringify({ target: target.slug, controls: [control.slug, other.slug], price,
  priceRefreshMs, reviewVisible, reviewRefreshMs,
  priceFetches: priceTrace.map(r => r.path), reviewFetches: reviewTrace.map(r => r.path),
  filterBrandCount: filters.brands.length, rawProductHasReservedBrand: hiddenBrand(raw.brand),
  productPagesHideReservedBrand: true }, null, 2));
