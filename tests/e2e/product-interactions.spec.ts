import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`sale badge and wishlist heart occupy opposite corners (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`/${locale}/shop`);
    const card = page.locator("article.product-card").first();
    const badge = card.getByText("-25%", { exact: true }).locator("..");
    const heart = card.getByRole("button", { name: locale === "ar" ? "إضافة إلى المفضلة" : "Add to wishlist" });
    await expect(badge).toBeVisible();
    await expect(heart).toBeVisible();
    const [sale, wishlist] = await Promise.all([badge.boundingBox(), heart.boundingBox()]);
    if (!sale || !wishlist) throw new Error("Expected both product card controls to have layout bounds");
    if (locale === "ar") expect(wishlist.x + wishlist.width).toBeLessThan(sale.x);
    else expect(sale.x + sale.width).toBeLessThan(wishlist.x);
  });
}

test("product card actions animate and announce cart and wishlist updates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/shop");

  const addButton = page.getByRole("button", { name: "Add Velvet Lip Tint, 3.5 ml, EGP 540 to bag" });
  await addButton.click();
  await expect(addButton).toHaveClass(/plus-confirmed/);
  await expect(addButton.locator(".cart-icon-bump")).toBeAttached();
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

test("incrementing the mobile bag count keeps the icon and badge without duplicate keys", async ({ page }) => {
  const duplicateKeys: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("two children with the same key")) duplicateKeys.push(message.text());
  });
  await page.goto("/en/shop");

  const add = page.getByRole("button", { name: "Add Velvet Lip Tint, 3.5 ml, EGP 540 to bag" });
  await add.click();
  await expect(page.getByRole("link", { name: "Bag, 1" })).toBeVisible();
  await add.click();
  const bag = page.getByRole("link", { name: "Bag, 2" });
  await expect(bag.locator(".cart-icon-bump")).toBeVisible();
  await expect(bag.getByText("2", { exact: true })).toBeVisible();
  expect(duplicateKeys).toEqual([]);
});

test("selecting a product size adds its price and label to the cart", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/shop");

  const card = page.locator("article.product-card").filter({ hasText: "Velvet Lip Tint" }).first();
  const sizeRadios = card.getByRole("radio");
  await sizeRadios.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(sizeRadios.nth(1)).toBeChecked();
  await card.getByRole("button", { name: "Add Velvet Lip Tint, Full size, EGP 720 to bag" }).click();
  await page.goto("/en/cart");

  await expect(page.getByText("Full size")).toBeVisible();
  const cartLine = page.getByRole("listitem").filter({ hasText: "Full size" });
  await expect(cartLine.getByText("EGP 720")).toBeVisible();
});

test("product card price rows align within a desktop grid row", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/shop");

  const positions = await page.locator("article.product-card").evaluateAll((cards) =>
    cards.slice(0, 4).map((card) => card.querySelector('button[aria-label^="Add"]')?.getBoundingClientRect().top),
  );
  expect(new Set(positions).size).toBe(1);
});

test("the shared product card is used on Home, Shop, Offers, Best Sellers, and Wishlist", async ({ page }) => {
  const routes = ["/en", "/en/shop", "/en/offers", "/en/best-sellers"];
  let shopCardClass = "";

  for (const route of routes) {
    await page.goto(route);
    const card = page.locator("main article.product-card").first();
    await expect(card).toBeVisible();
    await expect(card.locator("img.product-card-image")).toHaveCount(1);
    await expect(card.getByRole("heading", { level: 3 })).toBeVisible();
    await expect(card.getByRole("button", { name: /to bag$/ })).toHaveCount(1);
    if (route === "/en/shop") shopCardClass = (await card.getAttribute("class")) ?? "";
  }

  await page.addInitScript(() => {
    localStorage.setItem("upping-wishlist", JSON.stringify(["1"]));
    localStorage.setItem("upping-user", JSON.stringify({ name: "Amara", email: "amara@example.com" }));
  });
  await page.goto("/en/wishlist");
  const wishlistCard = page.locator("main article.product-card").first();
  await expect(wishlistCard).toBeVisible();
  await expect(wishlistCard.getByRole("button", { name: "Remove from wishlist" })).toBeVisible();
  expect(await wishlistCard.getAttribute("class")).toBe(shopCardClass);
});
