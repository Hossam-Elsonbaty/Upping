import { privacyFindings } from "../src/lib/api/privacy.mjs";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const api = process.env.API_URL;
const base = process.env.STOREFRONT_URL;
if (!api || !base) throw new Error("Set API_URL and STOREFRONT_URL");
let sale, multi;
for (let page = 1; page <= 20 && (!sale || !multi); page++) {
  const response = await fetch(api + "/api/store/v1/products?category=scale-test&limit=48&page=" + page);
  const data = await response.json();
  sale ||= data.items.find((p) => p.inStock && p.compareAtPrice > p.price);
  multi ||= data.items.find((p) => p.variants.filter((v) => v.inStock).length >= 2);
}
assert.ok(sale && multi, "Need stocked sale and multi-variant fixtures");
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const format = (n) => new Intl.NumberFormat("en-EG", { numberingSystem: "latn",
  minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
try {
  await page.goto(base + "/en/product/" + sale.slug);
  const saleLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  const productLd = saleLd.map(JSON.parse).find((x) => x["@type"] === "Product");
  const defaultSale = sale.variants.find((v) => v.isDefault) || sale.variants[0];
  assert.equal(productLd.offers.price, defaultSale.price);
  await page.goto(base + "/en/product/" + multi.slug);
  const variant = multi.variants.find((v) => v.inStock && !v.isDefault);
  assert.ok(variant, "Need a stocked alternate variant");
  await page.locator('input[value="' + variant.id + '"]').check({ force: true });
  assert.ok((await page.locator('label:has(input[value="' + variant.id + '"])').innerText()).includes(format(variant.price)));
  await page.getByRole("button", { name: "Add to bag", exact: true }).click();
  const cartResponse = page.waitForResponse((r) => r.url().includes("/checkout/quote") && r.request().method() === "POST" && r.ok());
  await page.goto(base + "/en/cart");
  const cartQuote = await (await cartResponse).json();
  assert.deepEqual(privacyFindings(cartQuote, "/checkout/quote", "POST", 200), []);
  assert.equal(cartQuote.items[0].variantId, variant.id);
  assert.equal(cartQuote.items[0].unitPrice, variant.price);
  const total = page.locator("aside dl div").filter({ has: page.locator("dt", { hasText: /^Total$/ }) }).locator("dd");
  await total.waitFor();
  assert.ok((await total.innerText()).includes(format(cartQuote.total)));
  const checkoutResponse = page.waitForResponse((r) => r.url().includes("/checkout/quote") && r.request().method() === "POST" && r.ok());
  await page.getByRole("link", { name: "Checkout", exact: true }).click();
  const checkoutQuote = await (await checkoutResponse).json();
  assert.deepEqual(privacyFindings(checkoutQuote, "/checkout/quote", "POST", 200), []);
  assert.equal(checkoutQuote.total, cartQuote.total);
  console.log(JSON.stringify({ salePrice: defaultSale.price, saleJsonLd: productLd.offers.price,
    alternateVariantPrice: variant.price, cartUnitPrice: cartQuote.items[0].unitPrice,
    cartTotal: cartQuote.total, checkoutTotal: checkoutQuote.total }, null, 2));
} finally { await browser.close(); }
