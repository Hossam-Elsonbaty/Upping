import { expect, test, type Locator } from "@playwright/test";

test.skip(process.env.PLAYWRIGHT_PRODUCTION !== "1", "Capture the production storefront.");

for (const locale of ["en", "ar"] as const) {
  for (const width of [390, 1280]) {
    test(`capture product cards at ${width}px (${locale})`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const capture = async (target: Locator, name: string) => {
        await target.scrollIntoViewIfNeeded();
        await target.locator("img").evaluateAll(async (images) => {
          await Promise.all(images.map((img) => {
            img.setAttribute("loading", "eager");
            return (img as HTMLImageElement).decode();
          }));
        });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await target.screenshot({ path: testInfo.outputPath(`${name}.png`) });
      };
      const sections = locale === "en"
        ? [["Best sellers", "home-best-sellers"], ["New offers", "home-offers"], ["New arrivals", "home-new-arrivals"]]
        : [["الأكثر مبيعاً", "home-best-sellers"], ["عروض جديدة", "home-offers"], ["وصل حديثاً", "home-new-arrivals"]];

      await page.goto(`/${locale}`);
      for (const [heading, file] of sections) {
        await capture(page.locator("main section").filter({ has: page.getByRole("heading", { name: heading, exact: true }) }), file);
      }

      await page.goto(`/${locale}/shop`);
      const cards = page.locator("article.product-card");
      await capture(page.locator("main"), "shop");
      await capture(cards.nth(0), "card-two-sizes");
      await capture(cards.nth(1), "card-one-size");
      await cards.nth(0).hover();
      await expect.poll(() => cards.nth(0).evaluate((card) => getComputedStyle(card).transform)).not.toBe("none");
      await capture(cards.nth(0), "card-hover");

      await page.goto(`/${locale}/shop?category=bundles-kits`);
      await capture(cards.filter({ has: page.locator('h3 a[href$="/everyday-glow-set"]') }), "card-no-size");
    });
  }
}
