import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`Home categories, offers, and newsletter work (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    const offersHeading = locale === "en" ? "New offers" : "عروض جديدة";
    await expect(page.locator("#best-sellers")).toBeAttached();
    await expect(page.locator("#offers")).toBeAttached();
    await expect(page.locator("#offers").getByRole("heading", { name: offersHeading })).toBeVisible();
    const categorySection = page.locator("main section").filter({ has: page.getByRole("heading", { name: locale === "en" ? "Shop by category" : "تسوّقي حسب الفئة" }) });
    await expect(categorySection.locator('a[href*="category="]')).toHaveCount(4);

    const button = page.getByRole("button", { name: locale === "en" ? "Subscribe" : "اشتراكي" });
    await expect(button).toBeVisible();
    const contrast = await button.evaluate((element) => {
      const parse = (color: string) => color.match(/[\d.]+/g)?.slice(0, 3).map(Number) || [0, 0, 0];
      const luminance = (color: string) => {
        const [r, g, b] = parse(color).map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const foreground = luminance(getComputedStyle(element).color);
      const background = luminance(getComputedStyle(element).backgroundColor);
      return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);

    await page.locator("#newsletter-email").fill("invalid");
    await button.click();
    await expect(page.locator("#newsletter-email-error")).toBeVisible();
    await page.locator("#newsletter-email").fill("beauty@example.com");
    await button.click();
    await expect(page.getByRole("status")).toBeVisible();
  });

  test(`Best sellers and Offers menu links scroll to active Home sections (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}/shop`);
    const menuButton = page.getByRole("button", { name: locale === "en" ? "Menu" : "القائمة" });
    await menuButton.click();
    const dialog = page.getByRole("dialog");
    const best = dialog.getByRole("link", { name: locale === "en" ? "Best sellers" : "الأكثر مبيعاً" });
    await best.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}#best-sellers$`));
    await expect(dialog).not.toBeVisible();
    await menuButton.click();
    await expect(page.getByRole("dialog").getByRole("link", { name: locale === "en" ? "Best sellers" : "الأكثر مبيعاً" })).toHaveAttribute("aria-current", "location");
    const offers = page.getByRole("dialog").getByRole("link", { name: locale === "en" ? "Offers" : "العروض" });
    await offers.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}#offers$`));
    await expect(page.locator("#offers")).toBeVisible();
    await expect(dialog).not.toBeVisible();
  });
}
