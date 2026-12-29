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

test("Home hero loads eagerly and React debugging is allowed only in development", async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (/eval\(\) is not supported|detected as the Largest Contentful Paint/i.test(message.text())) {
      warnings.push(message.text());
    }
  });

  const response = await page.goto("/en");
  const scriptPolicy = response?.headers()["content-security-policy"]?.split(";")
    .map((directive) => directive.trim()).find((directive) => directive.startsWith("script-src "));
  expect(scriptPolicy).toBeDefined();
  expect(scriptPolicy?.includes("'unsafe-eval'")).toBe(process.env.PLAYWRIGHT_PRODUCTION !== "1");

  const hero = page.getByRole("img", { name: "Scalp and hair care collection" });
  await expect(hero).toHaveAttribute("loading", "eager");
  await hero.evaluate((image: HTMLImageElement) => image.decode());
  await expect(hero).toBeVisible();
  expect(warnings).toEqual([]);
});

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
    await page.goto(`/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
  }

  await page.goto("/en/shop");
  await expect(page.locator("main article")).toHaveCount(24);

  await context.close();
});
