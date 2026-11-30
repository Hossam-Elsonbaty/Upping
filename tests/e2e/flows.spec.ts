import { test, expect } from "@playwright/test";

test("browse Home to Shop and add a product to bag", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("heading", { name:"Beauty, made yours" }).waitFor();
  await page.getByRole("link", { name:"Shop", exact:true }).first().click();
  await expect(page).toHaveURL(/\/shop/);
  await page.getByRole("button", { name:/Add .* to bag/ }).first().click();
  await expect(page.getByText("1", { exact:true }).first()).toBeVisible();
});

test("apply promo and place guest checkout", async ({ page }) => {
  await page.goto("/en/product/velvet-lip-tint");
  await page.getByRole("button", { name:"Add to bag" }).last().click();
  await page.goto("/en/cart");
  await page.getByLabel("Promo code").fill("UPPING10");
  await page.getByRole("button", { name:"OK" }).click();
  await expect(page.getByText("-$1.80")).toBeVisible();
  await page.getByRole("link", { name:"Continue to checkout" }).click();
  await page.getByLabel("Full name").fill("Nour Ahmed");
  await page.getByLabel("Phone").fill("+201001234567");
  await page.getByLabel("Address").fill("12 Garden Street");
  await page.getByRole("button", { name:"Place order" }).last().click();
  await expect(page.getByRole("heading", { name:"Order placed" })).toBeVisible();
});

test("sign up, add wishlist, and see saved product", async ({ page }) => {
  await page.goto("/en/sign-up");
  await page.getByLabel("Full name").fill("Nour Ahmed");
  await page.getByLabel("Email").fill("nour@example.com");
  await page.getByLabel("Phone").fill("+201001234567");
  await page.getByRole("textbox", { name:"Password", exact:true }).fill("Secret123");
  await page.getByRole("textbox", { name:"Confirm password", exact:true }).fill("Secret123");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name:"Sign up" }).click();
  await expect(page).toHaveURL(/\/account/);
  await page.goto("/en/shop");
  await page.getByRole("button", { name:"Add to wishlist" }).first().click();
  await page.goto("/en/wishlist");
  await expect(page.getByRole("heading", { name:"Wishlist" })).toBeVisible();
  await expect(page.getByRole("article").first()).toBeVisible();
});

test("switch language and preserve route with RTL", async ({ page }) => {
  await page.goto("/en/shop?category=Lips");
  await page.getByRole("button", { name:"Switch language" }).click();
  await expect(page).toHaveURL(/\/ar\/shop\?category=Lips/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name:"المتجر", level:1 })).toBeVisible();
});
