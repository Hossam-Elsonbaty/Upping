import { expect, test } from "@playwright/test";

test("product card actions animate and announce cart and wishlist updates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/shop");

  const addButton = page.getByRole("button", { name: "Add Velvet Lip Tint to bag" });
  await addButton.click();
  await expect(addButton).toHaveText("✓");
  await expect(page.getByRole("link", { name: "Bag, 1" }).locator(".cart-icon-bump")).toBeAttached();
  const bagToast = page.getByRole("status").filter({ hasText: "Added to bag" });
  await expect(bagToast).toBeVisible();
  await expect(bagToast.getByRole("link", { name: "View bag" })).toHaveAttribute("href", "/en/cart");

  const wishlist = page.getByRole("button", { name: "Add to wishlist" }).first();
  await wishlist.click();
  await expect(page.getByRole("status").filter({ hasText: "Added to wishlist" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove from wishlist" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Remove from wishlist" }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Removed from wishlist" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(3);
});
