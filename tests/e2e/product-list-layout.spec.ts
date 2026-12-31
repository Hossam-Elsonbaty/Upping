import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`Shop paginates the catalog (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}/shop`);
    await expect(page.locator("article.product-card")).toHaveCount(24);
    await page.getByRole("link", { name: locale === "ar" ? "الصفحة التالية" : "Next page" }).click();
    await expect(page).toHaveURL(`/${locale}/shop?page=2`);
    await expect(page.locator("article.product-card")).toHaveCount(1);
    await expect(page.getByRole("link", { name: locale === "ar" ? "الصفحة السابقة" : "Previous page" })).toBeVisible();
  });

  test(`Load more preserves scroll on best-sellers (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${locale}/best-sellers`);
    const loadMore = page.getByRole("link", { name: locale === "ar" ? "عرض المزيد" : "Load more products" });
    await loadMore.scrollIntoViewIfNeeded();
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeGreaterThan(100);

    await loadMore.click();
    await expect(page).toHaveURL(`/${locale}/best-sellers?page=2`);
    await expect(page.locator("article.product-card")).toHaveCount(12);
    await expect.poll(() => page.evaluate((before) => Math.abs(window.scrollY - before), scrollY)).toBeLessThan(8);
  });

  test(`New Arrivals cards align across different size rows (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${locale}`);
    const heading = page.getByRole("heading", { name: locale === "ar" ? "وصل حديثاً" : "New arrivals", exact: true });
    const cards = page.locator("section").filter({ has: heading }).locator("article.product-card");
    await expect(cards.first()).toBeVisible();
    const positions = await cards.evaluateAll((articles) => articles.slice(0, 2).map((article) => ({
      bottom: article.getBoundingClientRect().bottom,
      bag: article.querySelector("button:last-child")?.getBoundingClientRect().bottom,
    })));
    expect(positions).toHaveLength(2);
    expect(positions[0].bag).toBeDefined();
    expect(positions[0]).toEqual(positions[1]);
  });
}
