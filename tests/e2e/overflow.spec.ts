import { expect, test } from "@playwright/test";

const routes = [
  "",
  "/shop",
  "/product/velvet-lip-tint",
  "/cart",
  "/checkout",
  "/account",
  "/wishlist",
  "/sign-in",
  "/sign-up",
];

for (const locale of ["en", "ar"] as const) {
  test(`no horizontal overflow at 390px on storefront routes (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    for (const route of routes) {
      await page.goto(`/${locale}${route}`);
      await expect(page.locator("main")).toBeVisible();

      const widths = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));
      expect(
        Math.max(widths.document, widths.body),
        `${locale}${route || "/"} overflow: ${JSON.stringify(widths)}`,
      ).toBeLessThanOrEqual(widths.viewport);
    }
  });
}
