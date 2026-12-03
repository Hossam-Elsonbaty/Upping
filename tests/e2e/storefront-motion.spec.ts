import { expect, test } from "@playwright/test";

test("storefront motion plays as content enters and after navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");

  const categories = page.getByRole("heading", { name: "Shop by category" });
  await categories.scrollIntoViewIfNeeded();
  await expect(categories).toHaveAttribute("data-motion-entered", "");

  const shop = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Shop" });
  await shop.click();
  await expect(page).toHaveURL("/en/shop");
  const image = page.locator(".product-card-image").first();
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveAttribute("data-motion-entered", "");
});

test("reduced motion leaves Arabic product imagery and headings still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ar/shop");

  const heading = page.getByRole("heading", { level: 1 });
  const image = page.locator(".product-card-image").first();
  await image.scrollIntoViewIfNeeded();
  await expect(heading).toHaveCSS("animation-name", "none");
  await expect(image).toHaveCSS("animation-name", "none");
});
