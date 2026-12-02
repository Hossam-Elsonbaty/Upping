import { expect, test } from "@playwright/test";
import { products } from "../../src/mocks/products";

for (const locale of ["en", "ar"] as const) {
  test(`collection listings, SEO, and pagination (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const discounts = [...products]
      .filter((product) => Boolean(product.compareAtPrice))
      .sort((a, b) => (1 - b.price / (b.compareAtPrice || b.price)) - (1 - a.price / (a.compareAtPrice || a.price)));
    await page.goto(`/${locale}/offers`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(locale === "en" ? "Offers" : "العروض");
    const offerLinks = await page.locator("main article.product-card a").evaluateAll((anchors) => anchors.filter((_, index) => index % 2 === 0).map((anchor) => anchor.getAttribute("href")));
    expect(offerLinks).toEqual(discounts.map((product) => `/${locale}/product/${product.slug}`));
    await expect(page.locator("main article.product-card")).toHaveCount(discounts.length);

    const metadata = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content"),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      arabic: document.querySelector('link[rel="alternate"][hreflang="ar"]')?.getAttribute("href"),
      english: document.querySelector('link[rel="alternate"][hreflang="en"]')?.getAttribute("href"),
      jsonLd: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((script) => JSON.parse(script.textContent || "{}")),
    }));
    expect(metadata.title).toContain(locale === "en" ? "Offers" : "العروض");
    expect(metadata.description).toBeTruthy();
    expect(metadata.canonical).toContain(`/${locale}/offers`);
    expect(metadata.arabic).toContain("/ar/offers");
    expect(metadata.english).toContain("/en/offers");
    expect(metadata.jsonLd.some((item) => item["@type"] === "ItemList")).toBe(true);
    const sitemap = await page.request.get("/sitemap.xml");
    const sitemapXml = await sitemap.text();
    expect(sitemapXml).toContain(`/${locale}/offers`);
    expect(sitemapXml).toContain(`/${locale}/best-sellers`);

    await page.goto(`/${locale}/best-sellers`);
    const bestMetadata = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      arabic: document.querySelector('link[rel="alternate"][hreflang="ar"]')?.getAttribute("href"),
      english: document.querySelector('link[rel="alternate"][hreflang="en"]')?.getAttribute("href"),
      jsonLd: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((script) => JSON.parse(script.textContent || "{}")),
    }));
    expect(bestMetadata.canonical).toContain(`/${locale}/best-sellers`);
    expect(bestMetadata.arabic).toContain("/ar/best-sellers");
    expect(bestMetadata.english).toContain("/en/best-sellers");
    expect(bestMetadata.jsonLd.some((item) => item["@type"] === "ItemList")).toBe(true);
    const bestSellers = [...products].sort((a, b) => b.salesCount - a.salesCount);
    const bestLinks = await page.locator("main article.product-card a").evaluateAll((anchors) => anchors.filter((_, index) => index % 2 === 0).map((anchor) => anchor.getAttribute("href")));
    expect(bestLinks).toEqual(bestSellers.slice(0, 6).map((product) => `/${locale}/product/${product.slug}`));
    await page.getByRole("link", { name: locale === "en" ? "Load more products" : "عرض المزيد" }).click();
    await expect(page).toHaveURL(`/${locale}/best-sellers?page=2`);
    await expect(page.locator("main article.product-card")).toHaveCount(12);
  });

  test(`WhatsApp button details, location, and overlay visibility (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const englishMessage = "Hello Upping, I need help with my order or a product.";
    const arabicMessage = "مرحباً Upping، أحتاج مساعدة بخصوص طلب أو منتج.";
    const message = locale === "ar" ? arabicMessage : englishMessage;
    await page.goto(`/${locale}`);
    const whatsapp = page.getByRole("link", { name: locale === "ar" ? "تحدثي معنا على واتساب" : "Chat with us on WhatsApp" });
    await expect(whatsapp).toHaveAttribute("href", `https://wa.me/201080693891?text=${encodeURIComponent(message)}`);
    await expect(whatsapp).toHaveAttribute("target", "_blank");
    await expect(whatsapp).toHaveAttribute("rel", "noopener noreferrer");
    const position = await page.evaluate(() => {
      const button = document.querySelector(".whatsapp-float")!.getBoundingClientRect();
      const tabs = document.querySelector(".mobile-tab-bar")!.getBoundingClientRect();
      return {
        buttonBottom: button.bottom,
        tabsTop: tabs.top,
        buttonStart: getComputedStyle(document.querySelector(".whatsapp-widget")!).direction === "rtl" ? button.right : button.left,
      };
    });
    expect(position.buttonBottom, JSON.stringify(position)).toBeLessThan(position.tabsTop);
    expect(position.buttonStart).toBe(locale === "ar" ? 390 - 16 : 16);

    await page.getByRole("button", { name: locale === "en" ? "Menu" : "القائمة" }).click();
    await expect(whatsapp).toBeHidden();
    await page.getByRole("button", { name: locale === "en" ? "Close" : "إغلاق" }).click();
    await page.getByRole("button", { name: locale === "en" ? "Open search" : "فتح البحث" }).click();
    await expect(whatsapp).toBeHidden();
    await page.goto(`/${locale}/shop`);
    await page.getByRole("button", { name: locale === "en" ? /Add .* to bag/ : /أضيفي .* إلى الحقيبة/ }).first().click();
    await expect(whatsapp).toBeHidden();
    await page.goto(`/${locale}/shop`);
    await page.getByRole("button", { name: locale === "en" ? "Open filters" : "فتح عوامل التصفية" }).click();
    await expect(whatsapp).toBeHidden();
    await page.goto(`/${locale}/checkout`);
    await expect(page.locator(".whatsapp-float")).toHaveCount(0);

    await page.goto(`/${locale}/product/velvet-lip-tint`);
    const productUrl = page.url();
    const productName = locale === "ar" ? "صبغة شفاه مخملية" : "Velvet Lip Tint";
    const productMessage = `${message}\n${productName}\n${productUrl}`;
    await expect(page.getByRole("link", { name: locale === "ar" ? "تحدثي معنا على واتساب" : "Chat with us on WhatsApp" }))
      .toHaveAttribute("href", `https://wa.me/201080693891?text=${encodeURIComponent(productMessage)}`);
    const buttonBounds = await page.locator(".whatsapp-float").evaluate((button) => button.getBoundingClientRect().toJSON());
    const stickyBounds = await page.locator(".product-page .fixed.inset-x-0").evaluate((bar) => bar.getBoundingClientRect().toJSON());
    expect(buttonBounds.bottom).toBeLessThan(stickyBounds.top);
  });

  test(`all navigation destinations use collection pages; coupons are absent (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    const viewAll = locale === "en" ? "View all" : "عرض الكل";
    const bestSection = page.locator("main section").filter({ has: page.getByRole("heading", { name: locale === "en" ? "Best sellers" : "الأكثر مبيعاً" }) });
    const offersSection = page.locator("main section").filter({ has: page.getByRole("heading", { name: locale === "en" ? "New offers" : "عروض جديدة" }) });
    await expect(bestSection.getByRole("link", { name: viewAll })).toHaveAttribute("href", `/${locale}/best-sellers`);
    await expect(offersSection.getByRole("link", { name: viewAll })).toHaveAttribute("href", `/${locale}/offers`);
    const tabs = page.getByRole("navigation", { name: locale === "en" ? "Main navigation" : "التنقل الرئيسي" });
    await expect(tabs.getByRole("link", { name: locale === "en" ? "Offers" : "العروض" })).toHaveAttribute("href", `/${locale}/offers`);
    await expect(page.locator(`footer a[href="/${locale}/offers"]`)).toHaveCount(1);
    await expect(page.locator(`footer a[href="/${locale}/best-sellers"]`)).toHaveCount(1);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/${locale}/offers`);
    await expect(page.getByRole("button", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" })).toHaveAttribute("aria-current", "page");
    await page.goto(`/${locale}/best-sellers`);
    await expect(page.getByRole("button", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" })).toHaveAttribute("aria-current", "page");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);

    await page.getByRole("button", { name: locale === "en" ? "Menu" : "القائمة" }).click();
    const menu = page.getByRole("dialog", { name: locale === "en" ? "Menu" : "القائمة" });
    await menu.getByRole("button", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" }).click();
    const links = await menu.getByRole("navigation", { name: locale === "en" ? "Offers & Collections" : "العروض والمجموعات" }).getByRole("link").evaluateAll((items) => items.map((item) => item.getAttribute("href")));
    expect(links).toEqual([
      `/${locale}/offers`,
      `/${locale}/best-sellers`,
      `/${locale}/shop?category=bundles-kits`,
      `/${locale}/shop?sort=newest`,
    ]);
    await expect(menu.getByText(/discount coupons|كوبونات الخصم/i)).toHaveCount(0);
    await expect(page.locator('a[href*="coupon" i]')).toHaveCount(0);
    const response = await page.goto(`/${locale}/coupons`);
    expect(response?.status()).toBe(404);
  });
}
