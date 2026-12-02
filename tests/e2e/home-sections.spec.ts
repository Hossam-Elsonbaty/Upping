import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`Home categories, offers, and newsletter work (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    const offersHeading = locale === "en" ? "New offers" : "عروض جديدة";
    await expect(page.getByRole("heading", { name: offersHeading })).toBeVisible();
    const bestSellersSection = page.locator("main section").filter({ has: page.getByRole("heading", { name: locale === "en" ? "Best sellers" : "الأكثر مبيعاً" }) });
    const offersSection = page.locator("main section").filter({ has: page.getByRole("heading", { name: offersHeading }) });
    await expect(bestSellersSection.getByRole("link", { name: /View all|عرض الكل/ })).toHaveAttribute("href", `/${locale}/best-sellers`);
    await expect(offersSection.getByRole("link", { name: /View all|عرض الكل/ })).toHaveAttribute("href", `/${locale}/offers`);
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

  test(`Offers & Collections links navigate to their pages (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}/shop`);
    const menuButton = page.getByRole("button", { name: locale === "en" ? "Menu" : "القائمة" });
    await menuButton.click();
    const dialog = page.getByRole("dialog", { name: locale === "en" ? "Menu" : "القائمة" });
    await dialog.getByRole("button", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" }).click();
    const submenu = dialog.getByRole("navigation", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" });
    const expected = [
      [locale === "en" ? "Offers" : "العروض", `/${locale}/offers`],
      [locale === "en" ? "Best sellers" : "الأكثر مبيعاً", `/${locale}/best-sellers`],
      [locale === "en" ? "Bundles & Kits" : "الباقات والمجموعات", `/${locale}/shop?category=bundles-kits`],
      [locale === "en" ? "New Arrivals" : "وصل حديثاً", `/${locale}/shop?sort=newest`],
    ];
    await expect(submenu.getByRole("link")).toHaveCount(expected.length);
    for (const [index, [label, href]] of expected.entries()) {
      await expect(submenu.getByRole("link").nth(index)).toHaveText(label);
      await expect(submenu.getByRole("link").nth(index)).toHaveAttribute("href", href);
    }
    await submenu.getByRole("link", { name: expected[0][0] }).click();
    await expect(page).toHaveURL(`/${locale}/offers`);
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole("link", { name: expected[0][0] }).last()).toHaveAttribute("aria-current", "page");
    const tabs = page.getByRole("navigation", { name: locale === "en" ? "Main navigation" : "التنقل الرئيسي" });
    await expect(tabs.getByRole("link", { name: expected[0][0] })).toHaveAttribute("aria-current", "page");
    await page.goto(`/${locale}/best-sellers`);
    await expect(tabs.getByRole("link", { name: locale === "en" ? "Offers" : "العروض" })).toHaveAttribute("aria-current", "page");
  });

  test(`all Offers and Best sellers destinations and coupon removal (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/${locale}`);
    const desktopDropdown = page.getByRole("button", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" });
    await desktopDropdown.click();
    const desktopMenu = page.getByRole("navigation", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" });
    await expect(desktopMenu.getByRole("link", { name: locale === "en" ? "Offers" : "العروض" })).toHaveAttribute("href", `/${locale}/offers`);
    await expect(desktopMenu.getByRole("link", { name: locale === "en" ? "Best sellers" : "الأكثر مبيعاً" })).toHaveAttribute("href", `/${locale}/best-sellers`);
    await expect(page.locator(`footer a[href="/${locale}/offers"]`)).toHaveCount(1);
    await expect(page.locator(`footer a[href="/${locale}/best-sellers"]`)).toHaveCount(1);
    await page.goto(`/${locale}/offers`);
    await expect(page.getByRole("button", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" })).toHaveAttribute("aria-current", "page");
    await expect(page.locator('a[href*="coupon" i]')).toHaveCount(0);
    const response = await page.goto(`/${locale}/coupons`);
    expect(response?.status()).toBe(404);
  });
}
