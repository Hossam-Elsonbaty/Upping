import assert from "node:assert/strict";

const [mode, base] = process.argv.slice(2);
if (!["staging", "production"].includes(mode) || !base)
  throw new Error("Usage: node scripts/check-app-environment.mjs staging|production BASE_URL");
const staging = mode === "staging";
const origin = new URL(base).origin;

for (const path of ["/en", "/ar", "/en/shop", "/ar/shop"]) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  const header = response.headers.get("x-robots-tag") || "";
  assert.equal(/noindex/i.test(header), staging, path + " header");
  assert.equal(/<meta name="robots" content="[^"]*noindex/i.test(html), staging, path + " metadata");
  assert.equal(html.includes("Test environment</aside>"), staging, path + " ribbon");
}
for (const path of ["/en/cart", "/ar/checkout", "/en/account", "/en/sign-in"]) {
  const response = await fetch(origin + path, { redirect: "manual" });
  assert.ok(response.status < 500, path);
  if (staging) assert.match(response.headers.get("x-robots-tag") || "", /noindex/i, path);
}
const robots = await fetch(origin + "/robots.txt");
assert.equal(robots.status, 200);
const rules = await robots.text();
assert.equal(rules.split(String.fromCharCode(10)).some(line => line.trim() === "Disallow: /"), staging, "robots disallow all");
assert.equal(/^Sitemap:/m.test(rules), !staging, "robots sitemap");
const sitemap = await fetch(origin + "/sitemap.xml");
assert.equal(sitemap.status, staging ? 404 : 200, "sitemap status");
console.log(mode + " environment checks passed");
