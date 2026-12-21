const base = process.env.STOREFRONT_URL || "http://localhost:3212";
const api = process.env.API_URL || "https://localhost:7043";
const secret = process.env.REVALIDATE_SECRET;
async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url + " returned " + response.status);
  return response;
}
const list = await (await get(api + "/api/store/v1/products?limit=24")).json();
const product = list.items[0];
const variant = product.variants.find((item) => item.isDefault) || product.variants[0];
const page = await (await get(base + "/en/product/" + product.slug)).text();
const jsonLd = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map((match) => JSON.parse(match[1])).find((item) => item["@type"] === "Product");
if (!jsonLd || jsonLd.offers.price !== variant.price) throw new Error("Product JSON-LD price mismatch");
const missing = await fetch(api + "/api/store/v1/products/unknown-unpublished-scale-check");
const missingPage = await fetch(base + "/en/product/unknown-unpublished-scale-check");
const sitemap = await (await get(base + "/sitemap.xml")).text();
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const quote = await fetch(base + "/api/store/v1/checkout/quote", {
  method: "POST", headers: { "Content-Type": "application/json", Origin: api },
  body: JSON.stringify({ items: [{ variantId: variant.id, quantity: 1 }], promoCode: null }),
});
const quoteBody = await quote.json();
const bad = await fetch(base + "/api/revalidate", { method: "POST", headers: { Authorization: "Bearer wrong" } });
let callback;
if (secret) {
  const response = await fetch(base + "/api/revalidate", {
    method: "POST", headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
    body: JSON.stringify({ tags: ["catalog", "content"] }),
  });
  callback = response.status;
}
console.log(JSON.stringify({
  total: list.total, firstPrice: product.price, defaultVariantPrice: variant.price, jsonLdPrice: jsonLd.offers.price,
  missingApi: missing.status, missingPage: missingPage.status, sitemapUrls: urls.length,
  sitemapContainsProduct: urls.some((url) => url.endsWith("/product/" + product.slug)),
  quoteStatus: quote.status, quote: quoteBody, unauthorizedRevalidation: bad.status, callback,
}, null, 2));
if (missing.status !== 404 || missingPage.status !== 404 || !quote.ok || bad.status !== 401 || (secret && callback !== 200)) process.exitCode = 1;

