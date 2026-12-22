import { chromium } from "@playwright/test";
import { privacyFindings } from "../src/lib/api/privacy.mjs";

const base = process.env.STOREFRONT_URL || "http://localhost:3212";
const findings = new Set();
const pending = [];
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
page.on("response", (response) => {
  if (!new URL(response.url()).pathname.includes("/api/store/v1/")) return;
  pending.push((async () => {
    const type = response.headers()["content-type"] || "";
    if (!type.includes("json")) return;
    const body = await response.json().catch(() => null);
    for (const path of privacyFindings(body, response.url(), response.request().method(), response.status())) findings.add(new URL(response.url()).pathname + " " + path);
  })());
});
try {
  const sampleResponse = await page.request.get(base + "/api/store/v1/products?limit=1");
  if (!sampleResponse.ok()) throw new Error("Cannot load sample product");
  const sample = (await sampleResponse.json()).items[0];
  if (!sample) throw new Error("Empty catalog");
  for (const route of ["/en", "/en/shop", "/en/shop?q=scale", "/en/product/" + sample.slug]) {
    await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
  }
  const response = await page.request.get(base + "/api/store/v1/products?limit=48");
  if (!response.ok()) throw new Error("Catalog request failed: " + response.status());
  for (const path of privacyFindings(await response.json(), '/products', 'GET', response.status())) findings.add("/products " + path);
  const suggest = await page.request.get(base + "/api/store/v1/search/suggest?q=synthetic");
  if (!suggest.ok()) throw new Error("Suggest request failed: " + suggest.status());
  for (const path of privacyFindings(await suggest.json(), '/search/suggest', 'GET', suggest.status())) findings.add("/search/suggest " + path);
  await Promise.all(pending);
  if (findings.size) {
    console.error("Private fields in public responses:", [...findings].slice(0, 12));
    process.exitCode = 1;
  } else console.log("Public JSON privacy scan passed");
} finally {
  await browser.close();
}

