import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`capture requested mobile UI states (${locale})`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const capture = (name: string) => page.screenshot({
      path: testInfo.outputPath(`${locale}-${name}.png`),
      fullPage: true,
    });

    await page.goto(`/${locale}`);
    await capture("home");

    await page.goto(`/${locale}/shop`);
    await page.getByRole("button", { name: locale === "en" ? /^Price/ : /^السعر/ }).click();
    await expect(page.getByRole("dialog", { name: locale === "en" ? "Set price range" : "تحديد نطاق السعر" })).toBeVisible();
    await capture("shop-dropdown");

    await page.goto(`/${locale}`);
    await page.getByRole("button", { name: locale === "en" ? "Open search" : "فتح البحث" }).click();
    const search = page.getByRole("combobox", { name: locale === "en" ? "Search" : "بحث" });
    await search.fill(locale === "en" ? "Velvet" : "مخملية");
    await expect(page.getByRole("option").first()).toBeVisible();
    await capture("search");

    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: locale === "en" ? "Menu" : "القائمة" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await capture("mobile-menu");

    await page.goto(`/${locale}/shop`);
    const addToBag = page.getByRole("button", { name: locale === "en" ? "Add Velvet Lip Tint to bag" : /أضيفي .* إلى الحقيبة/ }).first();
    await addToBag.click();
    const toast = page.getByRole("status").filter({ hasText: locale === "en" ? "Added to bag" : "تمت الإضافة إلى الحقيبة" });
    await expect(toast).toBeVisible();
    await capture("toast");
  });
}
