import { expect, test } from "@playwright/test";

const routes = [
  "/en",
  "/en/shop",
  "/en/product/velvet-lip-tint",
  "/en/cart",
  "/en/checkout",
  "/ar",
  "/ar/shop",
  "/ar/product/velvet-lip-tint",
  "/ar/cart",
  "/ar/checkout",
];

test("locale and commerce routes do not emit hydration warnings", async ({ page }) => {
  const hydrationWarnings: string[] = [];
  page.on("console", (message) => {
    if (/hydration|did not match|server-rendered html|text content does not match/i.test(message.text())) {
      hydrationWarnings.push(message.text());
    }
  });

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    await page.waitForTimeout(150);
  }

  expect(hydrationWarnings).toEqual([]);
});

test("locale lang and dir are present in server HTML before JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  for (const locale of ["ar", "en"] as const) {
    await page.goto(`http://localhost:3000/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
  }

  await page.goto("http://localhost:3000/en/shop");
  await expect(page.locator("main article")).toHaveCount(6);

  await context.close();
});
