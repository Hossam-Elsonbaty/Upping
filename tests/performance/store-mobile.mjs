import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [lighthouseModule, output] = process.argv.slice(2);
if (!lighthouseModule || !output) throw new Error("Pass the local lighthouse entry point and a directory for results.");
const lighthouseUrl = pathToFileURL(resolve(lighthouseModule)).href;
const { default: lighthouse } = await import(lighthouseUrl);
const { launch } = createRequire(lighthouseUrl)("chrome-launcher");
const origin = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3100";
const security = process.env.STORE_PERFORMANCE_S2 === "1";
if (security && !["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname)) {
  throw new Error("S2 performance setup creates a test account and order. Use the local seeded storefront.");
}
await mkdir(output, { recursive: true });
const catalog = await fetch(`${origin}/api/store/v1/products/daily-gel-cleanser`);
if (!catalog.ok) throw new Error(`Seeded product unavailable (HTTP ${catalog.status})`);
const product = await catalog.json();
const variant = product.variants.find((row) => row.isDefault) ?? product.variants[0];

const chrome = await launch({
  chromePath: process.env.CHROME_PATH,
  chromeFlags: ["--headless", "--disable-extensions"],
});
try {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`);
  const context = browser.contexts()[0];
  const page = await context.newPage();
  await page.goto(`${origin}/en/cart`);
  await page.evaluate(({ productId, variantId }) => {
    localStorage.setItem("upping-store-cart", JSON.stringify([{ productId, variantId, quantity: 1 }]));
  }, { productId: product.id, variantId: variant.id });
  await page.close();

  const results = {};
  const routes = {
    Home: "/en",
    Shop: "/en/shop",
    Product: "/en/product/daily-gel-cleanser",
    Cart: "/en/cart",
    Checkout: "/en/checkout",
    ...(security ? { "Verify email": "/en/verify-email", "Forgot password": "/en/forgot-password", "Reset password": "/en/reset-password", Confirmation: "" } : {}),
  };
  for (const [label, initialRoute] of Object.entries(routes)) {
    let route = initialRoute;
    if (label === "Verify email") {
      routes.Confirmation = await prepareSecurityPages(context, origin, variant.id);
    }
    if (label === "Confirmation") route = routes.Confirmation;
    const runs = [];
    for (let index = 0; index < 3; index++) {
      const { lhr } = await lighthouse(origin + route, {
        port: chrome.port, formFactor: "mobile", logLevel: "error", disableStorageReset: true,
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      });
      if (lhr.runtimeError) throw new Error(`${label}: ${lhr.runtimeError.message}`);
      if (new URL(lhr.finalDisplayedUrl).pathname !== new URL(route, origin).pathname) {
        throw new Error(`${label} redirected to ${lhr.finalDisplayedUrl}`);
      }
      const result = Object.fromEntries(Object.entries(lhr.categories).map(([category, data]) =>
        [category, Math.round(data.score * 100)]));
      result.lcpMs = Math.round(lhr.audits["largest-contentful-paint"].numericValue);
      result.cls = lhr.audits["cumulative-layout-shift"].numericValue;
      result.tbtMs = Math.round(lhr.audits["total-blocking-time"].numericValue);
      const requests = lhr.audits["network-requests"].details?.items ?? [];
      result.turnstileRequests = requests.filter(({ url }) => new URL(url).hostname === "challenges.cloudflare.com").length;
      result.routeDataRequests = requests.filter(({ url }) => new URL(url).searchParams.has("_rsc")).length;
      runs.push(result);
      console.log(label, index + 1, result);
    }
    const median = Object.fromEntries(Object.keys(runs[0]).map((key) => [key, runs.map((run) => run[key]).sort((a, b) => a - b)[1]]));
    results[label] = { runs, median };
    await writeFile(resolve(output, "lighthouse-mobile.json"), JSON.stringify(results, null, 2) + "\n");
  }
} finally {
  await chrome.kill();
}

async function prepareSecurityPages(context, origin, variantId) {
  const page = await context.newPage();
  await page.goto(`${origin}/en`);
  const email = `lighthouse-${Date.now()}@upping.test`;
  const order = await page.evaluate(async ({ variantId, email }) => {
    const name = "Performance Test";
    const phone = "01001234567";
    const response = await fetch("/api/store/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({
        items: [{ variantId, quantity: 1 }], contact: { name, email, phone }, locale: "en",
        address: { fullName: name, phone, governorate: "Cairo", city: "Cairo", street: "Test St", building: "10" },
      }),
    });
    if (response.status !== 201) throw new Error(`Checkout fixture failed (${response.status})`);
    return (await response.json()).orderNumber;
  }, { variantId, email });
  await context.addInitScript(({ receipt, expectedOrigin }) => {
    if (location.origin === expectedOrigin) sessionStorage.setItem("upping-last-receipt", JSON.stringify(receipt));
  }, { receipt: { order, email }, expectedOrigin: origin });
  await page.evaluate(async ({ email }) => {
    const response = await fetch("/api/store/v1/auth/register", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email, name: "Performance Test", password: "Performance-Local-Test-26", locale: "en", newsletter: false,
      }),
    });
    if (response.status !== 201) throw new Error(`Account fixture failed (${response.status})`);
  }, { email });
  await page.close();
  return `/en/checkout/confirmation?order=${encodeURIComponent(order)}`;
}
