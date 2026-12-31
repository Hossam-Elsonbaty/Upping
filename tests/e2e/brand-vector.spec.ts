import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const output = process.env.BRAND_VECTOR_REPORT;
const logo = 'svg[role="img"][aria-label="Upping"]';

for (const locale of ["en", "ar"]) {
  for (const width of [390, 1280]) {
    for (const scale of [1, 2, 3]) {
      test(`vector logo ${locale} ${width}px at ${scale}x`, async ({ browser, baseURL }) => {
        const context = await browser.newContext({ baseURL, viewport: { width, height: 900 }, deviceScaleFactor: scale, colorScheme: "light" });
        try {
          const page = await context.newPage();
          await page.goto(`/${locale}`);
          const header = page.locator(`header a ${logo}`).first();
          const footer = page.locator(`footer a ${logo}`).first();
          for (const item of [header, footer]) {
            await expect(item).toBeVisible();
            await expect(item.locator("path")).toHaveCount(7);
            await expect(item).toHaveCSS("direction", "ltr");
            await expect(item).toHaveCSS("transform", "none");
          }
          await expect(header).toHaveCSS("fill", "rgb(15, 43, 33)");
          await expect(footer).toHaveCSS("fill", "rgb(234, 228, 213)");
          if (output) {
            await mkdir(output, { recursive: true });
            await header.screenshot({ path: resolve(output, `${locale}-${width}-logo-${scale}x.png`), animations: "disabled" });
          }
          if (output && scale === 1) {
            await mkdir(output, { recursive: true });
            for (const [name, target] of [["header", page.locator("header").first()], ["footer", page.locator("footer").filter({ has: page.locator(logo) }).first()]] as const) {
              await target.screenshot({ path: resolve(output, `${locale}-${width}-${name}.png`), animations: "disabled" });
            }
          }
          await page.goto(`/${locale}/sign-in`);
          await expect(page.locator(`main ${logo}`).first()).toBeVisible();
          if (output && scale === 1) {
            await page.screenshot({ path: resolve(output, `${locale}-${width}-sign-in.png`), animations: "disabled" });
          }
          if (output && scale === 1) {
            await page.goto("/icon.svg");
            await page.screenshot({ path: resolve(output, `${locale}-${width}-favicon.png`) });
          }
        } finally { await context.close(); }
      });
    }
  }
}

test("SVG favicon adapts to the system color scheme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/icon.svg");
  await expect(page.locator(".mark")).toHaveCSS("fill", "rgb(15, 43, 33)");
  await expect(page.locator(".background")).toHaveCSS("fill", "rgb(234, 228, 213)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator(".mark")).toHaveCSS("fill", "rgb(234, 228, 213)");
  await expect(page.locator(".background")).toHaveCSS("fill", "rgb(15, 43, 33)");
});
