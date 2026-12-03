import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`mobile global search finds products and brands (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    const searchLabel = locale === "en" ? "Search" : "بحث";
    await page.getByRole("button", { name: locale === "en" ? "Open search" : "فتح البحث" }).click();
    const search = page.getByRole("combobox", { name: searchLabel });
    await expect(search).toBeFocused();
    await search.fill(locale === "en" ? "Velvet Lip Tint" : "صبغة شفاه مخملية");
    await expect(page.getByRole("option", { name: new RegExp(locale === "en" ? "Velvet Lip Tint" : "صبغة شفاه مخملية") })).toBeVisible();
    await search.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/${locale}/shop\\?q=`));
    await expect(page.locator("main h1")).toHaveText(locale === "en" ? "Shop" : "المتجر");

    await page.goto(`/${locale}`);
    await page.getByRole("button", { name: locale === "en" ? "Open search" : "فتح البحث" }).click();
    const brandSearch = page.getByRole("combobox", { name: searchLabel });
    await brandSearch.fill("Velour");
    await expect(page.getByRole("group", { name: locale === "en" ? "Brands" : "العلامات التجارية" }).getByRole("option", { name: "Velour" })).toBeVisible();
    await page.getByRole("button", { name: /See all results|عرض كل النتائج/ }).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/shop\\?q=Velour`));
    await expect(page.locator("main article").first()).toBeVisible();
  });

  test(`mobile search closes with Escape and returns focus (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    const openButton = page.getByRole("button", { name: locale === "en" ? "Open search" : "فتح البحث" });
    await openButton.click();
    const search = page.getByRole("combobox", { name: locale === "en" ? "Search" : "بحث" });
    await expect(search).toBeFocused();
    await search.press("Escape");
    await expect(search).toHaveCount(0);
    await expect(openButton).toBeFocused();

    await openButton.click();
    await page.getByRole("button", { name: locale === "en" ? "Close" : "إغلاق" }).click();
    await expect(openButton).toBeFocused();
  });
}

test("user navigation and protected routes follow mock authentication", async ({ page }) => {
  await page.goto("/en");
  const account = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Account" });
  await account.click();
  await expect(page).toHaveURL("/en/sign-in");

  await page.getByRole("textbox", { name: "Email", exact: true }).fill("nour@example.com");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Secret123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/en/account");
  await page.goto("/en");
  await expect(account).toHaveAttribute("href", "/en/account");
  await account.click();
  await expect(page).toHaveURL("/en/account");

  await page.goto("/en/wishlist");
  await expect(page).toHaveURL("/en/wishlist");
});

test("signed-out account and wishlist routes redirect to sign-in", async ({ page }) => {
  await page.goto("/en/account");
  await expect(page).toHaveURL("/en/sign-in");
  await page.goto("/en/wishlist");
  await expect(page).toHaveURL("/en/sign-in");
});

test("normalized Arabic matches remain visible after submitting global search", async ({ page }) => {
  await page.goto("/ar");
  await page.getByRole("button", { name: "فتح البحث" }).click();
  const search = page.getByRole("combobox", { name: "بحث" });
  await search.fill("احمر خدود كريمي مضيء");
  await expect(page.getByRole("option", { name: /أحمر خدود/ })).toBeVisible();
  await search.press("Enter");
  await expect(page).toHaveURL(/\/ar\/shop\?q=/);
  await expect(page.locator('main a[href="/ar/product/glow-cream-blush"]').filter({ hasText: "أحمر خدود كريمي مضيء" })).toBeVisible();
});

test("keyboard selection opens the highlighted brand or product", async ({ page }) => {
  await page.goto("/en");
  const openSearch = page.getByRole("button", { name: "Open search" });
  const search = page.getByRole("combobox", { name: "Search" });
  await openSearch.click();
  await search.fill("velo");
  await expect(page.getByRole("option", { name: "Velour", exact: true })).toBeVisible();
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(page).toHaveURL("/en/shop?q=Velour");

  await openSearch.click();
  await search.fill("Glow Cream Blush");
  await expect(page.getByRole("option", { name: /Glow Cream Blush/ })).toBeVisible();
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(page).toHaveURL("/en/product/glow-cream-blush");
});

for (const locale of ["en", "ar"] as const) {
  test(`mobile tabs keep account and bag while search stays in the header (${locale})`, async ({ page }) => {
    const labels = locale === "en"
      ? { tabs: "Main navigation", search: "Search", account: "Account", bag: "Bag", language: "Switch language", target: "AR" }
      : { tabs: "التنقل الرئيسي", search: "بحث", account: "حسابي", bag: "الحقيبة", language: "تغيير اللغة", target: "EN" };

    await page.goto(`/${locale}`);
    const header = page.getByRole("banner");
    const tabs = page.getByRole("navigation", { name: labels.tabs });
    const bag = tabs.getByRole("link", { name: `${labels.bag}, 0` });
    const searchButton = header.getByRole("button", { name: locale === "ar" ? "فتح البحث" : "Open search" });

    await expect(tabs.getByRole("link")).toHaveCount(5);
    await expect(tabs.getByText(labels.search, { exact: true })).toHaveCount(0);
    await expect(header.locator('a[href$="/cart"], a[href$="/sign-in"]').filter({ visible: true })).toHaveCount(0);
    await expect(tabs.getByRole("link", { name: labels.account })).toHaveAttribute("href", `/${locale}/sign-in`);
    await expect(bag).toBeVisible();
    await expect(header.getByRole("button", { name: new RegExp(labels.language) })).toHaveText(labels.target);

    await searchButton.click();
    const search = header.getByRole("combobox", { name: labels.search });
    await expect(search).toBeFocused();
    await expect(searchButton).toHaveAttribute("aria-expanded", "true");
    await expect(page).toHaveURL(`/${locale}`);
    await search.press("Escape");
    await expect(searchButton).toBeFocused();

    await bag.click();
    await expect(page).toHaveURL(`/${locale}/cart`);
  });
}
