import { readFile } from "node:fs/promises";
const base = process.env.STOREFRONT_URL;
const trace = process.env.STORE_FETCH_TRACE_FILE;
const secret = process.env.REVALIDATE_SECRET;
const slug = process.env.PRODUCT_SLUG;
if (!base || !trace || !secret || !slug) throw new Error("Set STOREFRONT_URL, STORE_FETCH_TRACE_FILE, REVALIDATE_SECRET and PRODUCT_SLUG");
async function visit() {
  for (const path of ["/en", "/en/shop", "/en/shop?q=scale", "/en/product/" + encodeURIComponent(slug)]) {
    const response = await fetch(base + path);
    if (!response.ok) throw new Error(path + " returned " + response.status);
    await response.arrayBuffer();
  }
}
async function records() {
  const raw = await readFile(trace, "utf8").catch(() => "");
  return raw.trim().split("\n").filter(Boolean).map(JSON.parse);
}
function summarize(rows) {
  return rows.reduce((counts, row) => { const key = row.method + " " + row.path; counts[key] = (counts[key] || 0) + 1; return counts; }, {});
}
await visit(); await visit();
const before = (await records()).length;
const started = Date.now();
const response = await fetch(base + "/api/revalidate", { method: "POST", headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" }, body: JSON.stringify({ tags: ["catalog"] }) });
if (!response.ok) throw new Error("Revalidation returned " + response.status);
await visit();
const after = await records();
await visit();
const final = await records();
console.log(JSON.stringify({ simulated: true, elapsedMs: Date.now() - started, warmRefresh: summarize(after.slice(before)), repeat: summarize(final.slice(after.length)), traceObserved: final.length > 0 }, null, 2));
