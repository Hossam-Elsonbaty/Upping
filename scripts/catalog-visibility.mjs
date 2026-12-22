import { privacyFindings } from "../src/lib/api/privacy.mjs";
const api = process.env.API_URL, base = process.env.STOREFRONT_URL;
if (!api || !base) throw new Error("Set API_URL and STOREFRONT_URL");
async function json(path) { const r = await fetch(api + "/api/store/v1" + path); if (!r.ok) throw new Error(path + " " + r.status); const body = await r.json(); const findings = privacyFindings(body, path); if (findings.length) throw new Error(path + " " + findings[0]); return body; }
const first = await json("/products?limit=48");
const products = [...first.items];
for (let page = 2; page <= first.pages; page += 4) {
  const batch = await Promise.all(Array.from({ length: Math.min(4, first.pages - page + 1) }, (_, i) => json("/products?limit=48&page=" + (page + i))));
  products.push(...batch.flatMap((result) => result.items));
}
if (products.length !== first.total || new Set(products.map((p) => p.slug)).size !== first.total) throw new Error("Pagination totals or unique slugs mismatch");
if (products.some((p) => typeof p.price !== "number" || !Number.isFinite(p.price))) throw new Error("Missing public price");
const categories = await json("/categories"), filters = await json("/filters");
const search = await json("/products?q=scale&limit=48"), suggest = await json("/search/suggest?q=scale");
const sitemapResponse = await fetch(base + "/sitemap.xml"); if (!sitemapResponse.ok) throw new Error("Sitemap failed");
const sitemap = await sitemapResponse.text();
const missingSitemap = products.filter((p) => !sitemap.includes("/product/" + p.slug + "</loc>"));
if (missingSitemap.length) throw new Error("Sitemap missing " + missingSitemap.length + " products");
const fixtures = (process.env.HIDDEN_PRODUCT_SLUGS || "").split(",").filter(Boolean);
for (const slug of fixtures) {
  if (products.some((p) => p.slug === slug) || sitemap.includes("/product/" + slug + "</loc>")) throw new Error("Hidden product exposed: " + slug);
  const [a, b] = await Promise.all([fetch(api + "/api/store/v1/products/" + encodeURIComponent(slug)), fetch(base + "/en/product/" + encodeURIComponent(slug))]);
  if (a.status !== 404 || b.status !== 404) throw new Error("Hidden product did not return 404: " + slug);
}
console.log(JSON.stringify({ products: products.length, pages: first.pages, categories: categories.length, filterKeys: Object.keys(filters), searchTotal: search.total, suggestions: suggest.products?.length ?? null, missingSitemap: missingSitemap.length, hiddenFixturesChecked: fixtures.length }, null, 2));
