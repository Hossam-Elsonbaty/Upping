import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto((process.env.STOREFRONT_URL || "http://localhost:3212") + "/en", { waitUntil: "networkidle" });
  const result = await new AxeBuilder({ page }).analyze();
  console.log(JSON.stringify(result.violations.map(({id,nodes}) => ({id, nodes: nodes.slice(0,5).map(({target,html}) => ({target,html:html.slice(0,300)}))})), null, 2));
} finally { await browser.close(); }

