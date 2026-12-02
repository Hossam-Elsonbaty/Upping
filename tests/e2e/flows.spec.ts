import { test, expect } from "@playwright/test";

test("browse Home to Shop and add a product to bag", async ({ page }) => {
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  await page.getByRole("heading", { name:"Beauty that feels like you" }).waitFor();
  await page.getByRole("link", { name:"Shop", exact:true }).first().click();
  await expect(page).toHaveURL(/\/shop/);
  await expect(page.locator("main article")).toHaveCount(6);
  await page.getByRole("link", { name:"Load more products" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator("main article")).toHaveCount(12);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name:/^Filters/ }).click();
  await expect(page.getByRole("dialog", { name:"Filters" })).toBeVisible();
  const minimumPrice = page.getByRole("slider", { name:"Minimum price" });
  await minimumPrice.focus();
  await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name:/^Show \d+ results$/ }).click();
  await expect(page).toHaveURL(/minPrice=1/);
  await page.getByRole("button", { name:/^Filters/ }).click();
  await page.getByRole("button", { name:"Reset" }).click();
  await expect(page).toHaveURL(/\/en\/shop$/);
  await page.getByRole("button", { name:/Add .* to bag/ }).first().click();
  await expect(page.getByRole("link", { name: "Bag, 1", exact: true }).getByText("1", { exact: true })).toBeVisible();
});

test("apply promo and place guest checkout", async ({ page }) => {
  await page.goto("/en/product/velvet-lip-tint");
  const addToBag = page.getByRole("button", { name:"Add to bag" }).last();
  await addToBag.focus();
  await page.keyboard.press("Enter");
  await page.locator('.mobile-tab-bar a[href="/en/cart"]').click();
  await expect(page.getByLabel("Promo code")).toBeVisible();
  await expect(page).toHaveURL(/\/en\/cart/);
  await page.getByLabel("Promo code").fill("UPPING10");
  await page.getByRole("button", { name:"Apply" }).click();
  await expect(page.getByText(/-EGP\s*54/).last()).toBeVisible();
  await page.getByRole("link", { name:/Checkout/ }).click();
  await page.getByLabel("Full name").fill("Nour Ahmed");
  await page.getByLabel("Phone").fill("+201001234567");
  await page.getByLabel("Address").fill("12 Garden Street");
  await expect(page.getByRole("button", { name:/Place order/ })).toHaveCount(1);
  await page.getByRole("button", { name:/Place order/ }).click();
  await expect(page.getByRole("heading", { name:"Order placed" })).toBeVisible();
});

test("sign up, add wishlist, and see saved product", async ({ page }) => {
  await page.goto("/en/sign-up");
  await page.getByLabel("Full name").fill("Nour Ahmed");
  await page.getByRole("textbox", { name:"Email", exact:true }).fill("nour@example.com");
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
