import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`featured slides can be navigated in ${locale}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: locale === "ar" ? 390 : 1920, height: 900 });
    await page.goto(`/${locale}`);

    const rtl = locale === "ar";
    const hero = page.getByRole("region", { name: rtl ? "مختارات أوبينغ" : "Featured at Upping" });
    await expect(hero).toBeVisible();
    const width = await hero.evaluate((banner) => ({
      start: banner.getBoundingClientRect().left,
      end: banner.getBoundingClientRect().right,
      viewport: document.documentElement.clientWidth,
    }));
    expect(width.start).toBe(0);
    expect(width.end).toBe(width.viewport);
    const next = hero.getByRole("button", { name: rtl ? "الشريحة التالية" : "Next slide" });
    const dot = (index: number) => hero.getByRole("button", { name: rtl ? `عرض الشريحة ${index}` : `Go to slide ${index}` });
    await expect(dot(1)).toHaveAttribute("aria-current", "true");
    await expect(hero.getByRole("link")).toHaveCount(1);
    await hero.screenshot({ path: testInfo.outputPath(`hero-${locale}.png`) });
    await next.click();
    await expect(dot(2)).toHaveAttribute("aria-current", "true");
    await expect(hero.getByRole("link")).toHaveAttribute("href", `/${locale}/shop?category=Skincare`);
    await next.press(rtl ? "ArrowLeft" : "ArrowRight");
    await expect(dot(3)).toHaveAttribute("aria-current", "true");
    await dot(1).click();
    await expect(dot(1)).toHaveAttribute("aria-current", "true");
    await expect(hero.getByRole("link")).toHaveAttribute("href", `/${locale}/shop`);
  });
}

test("featured slides advance automatically and can be paused", async ({ page }) => {
  await page.goto("/en");
  const hero = page.getByRole("region", { name: "Featured at Upping" });
  await expect(hero.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true", { timeout: 10_000 });
  await hero.getByRole("button", { name: "Pause slideshow" }).click();
  await expect(hero.getByRole("button", { name: "Play slideshow" })).toBeVisible();
});
