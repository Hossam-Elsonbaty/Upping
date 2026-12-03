import { test, expect } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`EGP prices fit shop cards, product, cart, and checkout at 390px (${locale})`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width:390, height:844 });
    const expectNoHorizontalOverflow = async () => {
      const widths = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(widths.document, `${locale} layout overflow: ${JSON.stringify(widths)}`).toBeLessThanOrEqual(widths.viewport);
    };
    const capture = async (screen: string) => {
      await page.screenshot({ path:testInfo.outputPath(`${locale}-${screen}.png`), fullPage:true });
      await expectNoHorizontalOverflow();
    };

    await page.goto(`/${locale}/shop`);
    const firstProductCard = page.locator("main article").first();
    const cardPrice = firstProductCard.getByText(locale === "ar" ? "540 ج.م" : "EGP 540", { exact: true });
    await expect(cardPrice).toHaveAttribute("dir", "auto");
    await expect(firstProductCard.getByText("540", { exact: true })).toBeVisible();
    const cardWidths = await firstProductCard.evaluate((card) => ({
      width: card.clientWidth,
      contentWidth: card.scrollWidth,
    }));
    expect(cardWidths.contentWidth, `${locale} ProductCard overflow: ${JSON.stringify(cardWidths)}`).toBeLessThanOrEqual(cardWidths.width);
    await capture("shop");

    await page.goto(`/${locale}/product/velvet-lip-tint`);
    await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
    await expect(page.getByText(locale === "ar" ? /540\s*ج\.م/ : /EGP\s*540/).first()).toBeVisible();
    await expect(page.getByRole("button", { name:locale === "ar" ? "أضيفي للحقيبة" : "Add to bag" })).toHaveCount(1);
    await capture("product");
    const addToBag = page.getByRole("button", { name:locale === "ar" ? "أضيفي للحقيبة" : "Add to bag" }).last();
    await addToBag.focus();
    await page.keyboard.press("Enter");
    await page.locator(`.mobile-tab-bar a[href="/${locale}/cart"]`).click();
    await expect(page.getByText(locale === "ar" ? /560\s*ج\.م/ : /EGP\s*560/).first()).toBeVisible();
    await capture("cart");
    await page.getByLabel(locale === "ar" ? "رمز الخصم" : "Promo code").fill("UPPING10");
    await page.getByRole("button", { name:locale === "ar" ? "تطبيق" : "Apply" }).click();
    await expect(page.getByText(locale === "ar" ? /506\s*ج\.م/ : /EGP\s*506/).first()).toBeVisible();
    await capture("cart-promo");
    const checkoutLink = page.locator(`a[href="/${locale}/checkout"]`).first();
    await checkoutLink.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/${locale}/checkout$`));
    await expect(page.getByRole("heading", { name:locale === "ar" ? "التوصيل والدفع" : "Delivery & Payment" })).toBeVisible();
    await expect(page.getByText(locale === "ar" ? /506\s*ج\.م/ : /EGP\s*506/).first()).toBeVisible();
    await capture("checkout");
  });
}
