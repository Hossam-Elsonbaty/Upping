import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const base = process.env.STOREFRONT_URL || "http://localhost:3212";
const api = process.env.API_URL || "https://localhost:7043";
const output = "test-results/catalog-scale";
await mkdir(output, { recursive: true });
async function json(path, options) {
  const response = await fetch(api + "/api/store/v1" + path, options);
  if (!response.ok) throw new Error(path + " returned " + response.status);
  return response.json();
}
const first = await json("/products?limit=24");
const product = (await json("/products?category=scale-test&limit=1")).items[0];
if (!product) throw new Error("Empty catalog");
const routes = { Home: "/en", Shop: "/en/shop", Product: "/en/product/" + product.slug, Search: "/en/shop?q=scale" };
let results = { total: first.total, product: product.slug, latency: {}, lighthouse: {}, accessibility: [], navigation: [] };
if (process.env.SCALE_REUSE_RESULTS === "1") {
  results = JSON.parse(await readFile(output + "/results.json", "utf8"));
  results.accessibility = [];
  results.navigation = [];
  results.lighthouse = {};
} else {
for (const path of ["/products?limit=24", "/products?limit=24&page=200", "/search/suggest?q=scale", "/filters", "/categories"]) {
  const samples = [];
  for (let i = 0; i < 5; i++) {
    const start = performance.now();
    await json(path);
    samples.push(Math.round(performance.now() - start));
  }
  samples.sort((a,b) => a-b);
  console.log("Latency complete", path, samples);
  results.latency[path] = { medianMs: samples[2], maxMs: samples[4], samples };
}
const variant = product.variants.find((item) => item.isDefault) || product.variants[0];
results.price = { api: product.price, variant: variant.price };
const quoteResponse = await fetch(base + "/api/store/v1/checkout/quote", {
  method: "POST", headers: { "Content-Type": "application/json", Origin: api },
  body: JSON.stringify({ items: [{ variantId: variant.id, quantity: 1 }], promoCode: null }),
});
results.quote = { status: quoteResponse.status, body: await quoteResponse.json() };
}
await writeFile(output + "/results.json", JSON.stringify(results, null, 2));
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [360, 390, 768, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    for (const [name, path] of Object.entries(routes)) {
      await page.goto(base + path, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.locator("main").waitFor();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      const axe = await new AxeBuilder({ page }).analyze();
      results.accessibility.push({ name, width, overflow, violations: axe.violations.map(({id, impact}) => ({id, impact})) });
    }
    await context.close();
  }
  const page = await browser.newPage();
  for (let i = 0; i < 5; i++) {
    await page.goto(base + "/en/shop?category=scale-test");
    const link = page.locator('a[href*="/product/"]').first();
    const start = performance.now();
    await link.click();
    await page.waitForURL("**/product/**");
    await page.locator(".product-page h1").waitFor();
    results.navigation.push(Math.round(performance.now() - start));
  }
  await page.close();
} finally { await browser.close(); }
await writeFile(output + "/results.json", JSON.stringify(results, null, 2));
const chrome = await launch({ chromePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", chromeFlags: ["--headless", "--disable-extensions"] });
try {
  for (const [name, path] of Object.entries(routes)) {
    const runs = [];
    for (let i = 0; i < 3; i++) {
      const { lhr } = await lighthouse(base + path, { port: chrome.port, formFactor: "mobile", logLevel: "error", onlyCategories: ["performance", "accessibility", "best-practices", "seo"] });
      if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
      runs.push({ ...Object.fromEntries(Object.entries(lhr.categories).map(([key, value]) => [key, Math.round(value.score * 100)])),
        lcpMs: Math.round(lhr.audits["largest-contentful-paint"].numericValue),
        cls: lhr.audits["cumulative-layout-shift"].numericValue, tbtMs: Math.round(lhr.audits["total-blocking-time"].numericValue) });
    }
    const median = Object.fromEntries(Object.keys(runs[0]).map((key) => [key, runs.map((run) => run[key]).sort((a,b) => a-b)[1]]));
    results.lighthouse[name] = { runs, median };
    console.log(name, median);
    await writeFile(output + "/results.json", JSON.stringify(results, null, 2));
  }
} finally { await chrome.kill(); }

