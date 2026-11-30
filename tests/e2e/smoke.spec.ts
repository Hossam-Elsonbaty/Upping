import { test, expect } from "@playwright/test";

test("browse home and shop", async ({ page }) => {
  await page.goto("/ar");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "المتجر" }).first().click();
  await expect(page).toHaveURL(/\/shop/);
  await expect(page.getByRole("heading", { name: "المتجر", level: 1 })).toBeVisible();
});
