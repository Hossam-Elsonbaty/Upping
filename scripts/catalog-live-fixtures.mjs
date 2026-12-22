import { privacyFindings } from "../src/lib/api/privacy.mjs";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";

const api = process.env.API_URL;
const base = process.env.STOREFRONT_URL;
const trace = process.env.STORE_FETCH_TRACE_FILE;
if (process.env.ALLOW_LOCAL_SCALE_MUTATIONS !== "1" || !api || !base ||
    !["localhost", "127.0.0.1"].includes(new URL(api).hostname) ||
    !["localhost", "127.0.0.1"].includes(new URL(base).hostname) || !process.env.OWNER_PASSWORD) {
  throw new Error("Use an isolated local test database and explicitly enable local mutations");
}
let cookie = "";
async function request(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => null);
  return { response, body };
}
async function admin(path, method = "GET", body) {
  const result = await request(api + "/api/admin/v1" + path, {
    method, headers: { Origin: api, ...(cookie ? { Cookie: cookie } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!result.response.ok) throw new Error("Admin " + path + " returned " + result.response.status + " " + JSON.stringify(result.body));
  return result;
}
async function store(path, body, extra = {}) {
  const result = await request(base + "/api/store/v1" + path, {
    ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
    headers: { Origin: base, ...(body ? { "Content-Type": "application/json" } : {}), ...extra },
  });
  const findings = privacyFindings(result.body, path, body ? "POST" : "GET", result.response.status);
  if (findings.length) throw new Error("Private response " + path + ": " + findings[0]);
  return result;
}
const login = await admin("/auth/login", "POST", { email: "owner@upping.test", password: process.env.OWNER_PASSWORD });
cookie = login.response.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
if (!cookie) throw new Error("Owner login did not set a cookie");
const identity = await admin("/auth/me");
const rows = [];
for (let page = 1, pages = 1; page <= pages; page++) {
  const result = (await admin("/products/bulk?search=Scale%20test%20product&limit=100&page=" + page)).body;
  pages = result.pages;
  rows.push(...result.items);
}
const slugFor = (r) => "scale-test-product-" + r.sku.match(/^SCALE-(\d{6})/)[1];
const hidden = rows.filter((r) => !r.sellOnline);
const unpriced = rows.filter((r) => r.sellOnline && r.price == null);
const sitemap = await (await fetch(base + "/sitemap.xml")).text();
const hiddenSlugs = new Set([...hidden, ...unpriced].map(slugFor));
for (const slug of hiddenSlugs) if (sitemap.includes("/product/" + slug + "</loc>")) throw new Error("Hidden sitemap entry: " + slug);
const category = (await store("/categories")).body.find((c) => c.slug === "scale-test");
const filterCategory = (await store("/filters")).body.categories.find((c) => c.slug === "scale-test");
const categoryTotal = (await store("/products?category=scale-test&limit=1")).body.total;
if (category?.productCount !== categoryTotal || filterCategory?.productCount !== categoryTotal) throw new Error("Category counts differ");
for (const row of [...hidden.slice(0, 3), ...unpriced.slice(0, 3)]) {
  const slug = slugFor(row);
  const direct = await store("/products/" + slug);
  const page = await fetch(base + "/en/product/" + slug);
  const search = await store("/products?q=" + encodeURIComponent(row.nameEn));
  const suggest = await store("/search/suggest?q=" + encodeURIComponent(row.nameEn));
  if (direct.response.status !== 404 || page.status !== 404 ||
      sitemap.includes("/product/" + slug + "</loc>") ||
      search.body?.items?.some((p) => p.slug === slug) || suggest.body?.products?.some((p) => p.slug === slug)) {
    throw new Error("Hidden product exposed: " + slug);
  }
}
const listed = (await store("/products?category=scale-test&limit=48&inStock=true")).body.items;
const candidates = listed.filter((p) => p.inStock && !p.compareAtPrice && p.variants.length === 1).slice(0, 3);
if (candidates.length < 3) throw new Error("Need three stocked non-sale single-variant fixtures");
const oos = (await store("/products?category=scale-test&limit=48&inStock=false")).body.items.find((p) => !p.inStock);
if (!oos) throw new Error("No out-of-stock fixture");
const oosQuote = await store("/checkout/quote", { items: [{ variantId: oos.variants[0].id, quantity: 1 }], promoCode: null });
if (oosQuote.response.status !== 409 || oosQuote.body?.error?.code !== "OUT_OF_STOCK") throw new Error("Unexpected stock response");
const product = candidates[0], variant = product.variants[0];
const quote = await store("/checkout/quote", { items: [{ variantId: variant.id, quantity: 1 }], promoCode: null });
if (!quote.response.ok) throw new Error("Stocked quote failed " + JSON.stringify(quote.body));
const contact = { name: "Scale Test Customer", email: "scale-order@example.invalid", phone: "01012345678" };
const address = { fullName: contact.name, phone: contact.phone, governorate: "Cairo", city: "Cairo",
  street: "Test Street", building: "12", apartment: "3", notes: null };
const order = await store("/orders", { items: [{ variantId: variant.id, quantity: 1 }], promoCode: null,
  contact, address, locale: "en", notes: null }, { "Idempotency-Key": randomUUID() });
if (!order.response.ok) throw new Error("Guest order failed " + JSON.stringify(order.body));
const number = order.body.orderNumber;
try {
  if (!number) throw new Error("Order number missing");
  for (const key of ["subtotal", "discount", "shipping", "vatAmount", "total"]) {
    if (order.body[key] !== quote.body[key]) throw new Error("Order and quote differ for " + key);
  }
} finally {
  if (number) await admin("/orders/" + encodeURIComponent(number) + "/status", "POST", { status: "cancelled", note: "Isolated scale verification", restock: true });
}
async function traceRows() {
  if (!trace) return [];
  return (await readFile(trace, "utf8").catch(() => "")).trim().split("\n").filter(Boolean);
}
async function refreshJob() {
  const job = await request(api + "/internal/jobs/tick", { method: "POST",
    headers: { Origin: api, "X-Upping-Jobs-Secret": "local-test-jobs-000000000000000000000000000000" } });
  if (!job.response.ok) throw new Error("Job tick failed " + JSON.stringify(job.body));
}
function counts(lines) {
  return lines.map(JSON.parse).reduce((out, row) => {
    const key = row.method + " " + row.path; out[key] = (out[key] || 0) + 1; return out;
  }, {});
}
function cardHasPrice(html, slug, price) {
  const formatted = new Intl.NumberFormat("en-EG", { numberingSystem: "latn", minimumFractionDigits: Number.isInteger(price) ? 0 : 2, maximumFractionDigits: Number.isInteger(price) ? 0 : 2 }).format(price);
  return [...html.matchAll(/<article\b[\s\S]*?<\/article>/g)].some((m) => m[0].includes("/product/" + slug) && m[0].includes(">" + formatted + "</bdi>"));
}
async function visitHtml(path) {
  const r = await fetch(base + path); if (!r.ok) throw new Error(path + " returned " + r.status); return r.text();
}
async function changeAndMeasure(products) {
  const edits = [];
  for (const p of products) {
    const fresh = (await admin("/products/bulk?search=" + encodeURIComponent(p.name.en))).body.items;
    const row = fresh.find((r) => r.variantId === p.variants[0].id);
    if (!row) throw new Error("No matching admin row");
    edits.push({ variantId: row.variantId, rowVersion: row.rowVersion, nameAr: null, nameEn: null,
      costPrice: null, price: Math.round((row.price + 7.25) * 100) / 100, tiers: null });
  }
  await visitHtml("/en/shop?category=scale-test");
  for (const p of products) {
    await visitHtml("/en/product/" + p.slug);
    await visitHtml("/en/shop?q=" + encodeURIComponent(p.name.en));
  }
  const before = (await traceRows()).length;
  const started = Date.now();
  const result = await admin("/products/bulk", "PATCH", edits);
  if (result.body.some((r) => r.status !== "updated")) throw new Error("Price update failed " + JSON.stringify(result.body));
  await refreshJob();
  const checks = [];
  for (const [i, p] of products.entries()) {
    const expected = edits[i].price;
    let ok = false, observed;
    while (Date.now() - started < 60000) {
      const page = await fetch(base + "/en/product/" + p.slug);
      const html = await page.text();
      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((m) => JSON.parse(m[1])).find((x) => x["@type"] === "Product");
      const list = await store("/products?q=" + encodeURIComponent(p.name.en) + "&limit=48");
      const found = list.body?.items?.find((x) => x.slug === p.slug);
      const q = await store("/checkout/quote", { items: [{ variantId: p.variants[0].id, quantity: 1 }], promoCode: null });
      const listHtml = await visitHtml("/en/shop?category=scale-test");
      const searchHtml = await visitHtml("/en/shop?q=" + encodeURIComponent(p.name.en));
      observed = { page: ld?.offers?.price, list: cardHasPrice(listHtml, p.slug, expected), search: cardHasPrice(searchHtml, p.slug, expected), apiList: found?.price,
        quote: q.body?.items?.[0]?.unitPrice ?? q.body?.lines?.[0]?.unitPrice };
      if (observed.page === expected && observed.list && observed.search && observed.apiList === expected && observed.quote === expected) { ok = true; break; }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    checks.push({ slug: p.slug, expected, observed, ok, elapsedMs: Date.now() - started });
  }
  const after = await traceRows();
  return { checks, serverFetches: counts(after.slice(before)) };
}
await refreshJob();
const single = await changeAndMeasure(candidates.slice(0, 1));
// Refresh row versions before the second edit.
for (const p of candidates) {
  const fresh = (await admin("/products/bulk?search=" + encodeURIComponent(p.name.en))).body.items;
  for (const r of fresh) {
    const i = rows.findIndex((old) => old.variantId === r.variantId);
    if (i >= 0) rows[i] = r;
  }
}
const bulk = await changeAndMeasure(candidates.slice(0, 3));
console.log(JSON.stringify({ ownerAuthenticated: !!identity.body, adminRows: rows.length,
  categoryTotal, hiddenProducts: hiddenSlugs.size, hiddenRows: hidden.length, unpricedRows: unpriced.length, hiddenSamplesChecked: Math.min(3, hidden.length),
  unpricedSamplesChecked: Math.min(3, unpriced.length), quoteStatus: quote.response.status,
  outOfStockStatus: oosQuote.response.status, outOfStockCode: oosQuote.body.error.code,
  guestOrderCreatedAndCancelled: !!number, single, bulk }, null, 2));
if ([...single.checks, ...bulk.checks].some((c) => !c.ok)) process.exitCode = 1;
