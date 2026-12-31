import { test, expect } from "@playwright/test";

for (const locale of ["en", "ar"]) {
  for (const width of [390, 1280]) {
    test(`brand comparison ${locale} ${width}`, async ({ page }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const go = async (route: string) => {
        await page.goto(`/${locale}${route}`);
        await page.waitForLoadState("networkidle");
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(Array.from(document.images, img => {
            img.loading = "eager";
            return img.decode().catch(() => {});
          }));
        });
      };
      const capture = (name: string, fullPage = true) => page.screenshot({
        path: `${process.env.BRAND_OUTPUT || "test-results/brand"}/${locale}-${width}-${name}.png`,
        fullPage, animations: "disabled",
      });
      await go("");
      await expect(page.locator('header a svg[role="img"][aria-label="Upping"]')).toBeVisible();
      await expect(page.locator('footer svg[role="img"][aria-label="Upping"]')).toBeVisible();
      await expect(page.locator("main h2").first()).toHaveCSS("font-family", locale === "ar" ? /Cairo/i : /Fraunces/i);
      await expect(page.locator(".newsletter-submit")).toHaveCSS("background-color", "rgb(184, 155, 94)");
      await expect(page.locator(".newsletter-submit")).toHaveCSS("color", "rgb(15, 43, 33)");
      await capture("home");
      if (width === 390) {
        await page.getByRole("button", { name: locale === "en" ? "Menu" : "القائمة" }).click();
        await expect(page.getByRole("dialog")).toBeVisible();
      } else {
        await page.locator('header nav button[aria-haspopup="true"]').click();
        await expect(page.locator("header nav nav")).toBeVisible();
      }
      await capture("menu", false);
      if (width === 1280) {
        await page.keyboard.press("Escape");
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole("button", { name: locale === "en" ? "Menu" : "القائمة" }).click();
        await expect(page.getByRole("dialog")).toBeVisible();
        await page.setViewportSize({ width, height: 900 });
        await capture("mobile-menu", false);
      }
      await go("/shop");
      await capture("shop");
      await go("/product/velvet-lip-tint");
      await capture("product");
      await page.getByRole("button", { name: locale === "en" ? "Add to bag" : "أضيفي للحقيبة" }).last().click();
      await expect(page.locator(".toast-viewport [role=status]")).toBeVisible();
      await capture("toast", false);
      await go("/cart");
      await expect(page.locator(`main a[href="/${locale}/checkout"]`).first()).toBeVisible();
      await capture("cart");
      await go("/checkout");
      await expect(page.locator("#checkout-form")).toBeVisible();
      await capture("checkout");
      await go("/sign-in");
      await capture("sign-in");
    });
  }
}
