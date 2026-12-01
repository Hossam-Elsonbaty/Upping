import { expect, test } from "@playwright/test";

test("shop filter chips update URL through keyboard-accessible dropdowns", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/shop");

  const category = page.getByRole("button", { name: /^Category/ });
  await category.click();
  await page.getByRole("option", { name: "Lips" }).click();
  await expect(page).toHaveURL(/category=Lips/);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const skinType = page.getByRole("button", { name: /^Skin type/ });
  await skinType.click();
  await page.getByRole("option", { name: "Oily" }).click();
  await expect(page).toHaveURL(/skinType=Oily/);

  const brand = page.getByRole("button", { name: /^Brand/ });
  await brand.click();
  await page.getByRole("checkbox", { name: "Velour" }).click();
  await expect(page).toHaveURL(/brand=Velour/);
  await page.getByRole("checkbox", { name: "Bloomlab" }).click();
  await expect(page).toHaveURL(/brand=Velour.*brand=Bloomlab/);

  const price = page.getByRole("button", { name: /^Price/ });
  await price.click();
  await page.getByRole("slider", { name: "Maximum price" }).press("ArrowLeft");
  await page.getByRole("button", { name: "Apply" }).last().click();
  await expect(page).toHaveURL(/maxPrice=2999/);

  const sort = page.getByRole("button", { name: /^Sort/ });
  await sort.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Featured" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Price: low to high" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/sort=rating/);

  await category.click();
  await page.keyboard.press("Escape");
  await expect(category).toBeFocused();
  await expect(page.getByRole("listbox", { name: "Choose category" })).toHaveCount(0);
});
