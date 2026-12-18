import { chromium } from "@playwright/test";

const argument = process.argv.find((value) => value.startsWith("--base-url="));
const base = argument?.slice("--base-url=".length) || process.env.SMOKE_BASE_URL;
if (!base) throw new Error("Provide --base-url=https://store.example");
const browser = await chromium.launch({ channel: process.env.SMOKE_BROWSER_CHANNEL || "msedge" });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
try {
  for (const path of ["/en", "/en/shop", "/en/cart", "/en/checkout", "/en/account", "/en/sign-in"]) {
    const response = await page.goto(new URL(path, base).href);
    if (response?.status() !== 200) throw new Error(path + " returned " + response?.status());
    const headers = response.headers();
    for (const name of ["content-security-policy", "x-content-type-options", "x-frame-options", "referrer-policy"]) {
      if (!headers[name]) throw new Error(path + " missing " + name);
    }
    if (["/en/cart", "/en/checkout", "/en/account", "/en/sign-in"].includes(path)) {
      const robots = await page.locator('meta[name="robots"]').getAttribute("content");
      if (!robots?.includes("noindex")) throw new Error(path + " missing noindex");
    }
    console.log("PASS", path);
  }
  const api = await page.request.get(new URL("/api/store/v1/config", base).href);
  if (!api.ok()) throw new Error("Store proxy returned " + api.status());
  if (errors.length) throw new Error("Browser errors: " + errors.join("; "));
  console.log("PASS store proxy and browser console");
} finally {
  await browser.close();
}
