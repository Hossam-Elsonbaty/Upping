import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";

const product = "daily-gel-cleanser";
const password = "StoreTest-2026";
const api = "/api/store/v1";
const resolveModule = createRequire(resolve("package.json")).resolve;
const axePath = resolveModule("axe-core/axe.min.js", { paths: [resolveModule("jest-axe")] });

type Locale = "en" | "ar";

async function addProduct(page: Page, locale: Locale = "en") {
  await page.goto(`/${locale}/product/${product}`);
  await page.getByRole("button", { name: locale === "ar" ? "أضيفي للحقيبة" : "Add to bag" }).filter({ visible: true }).click();
}

async function checkout(page: Page, email: string) {
  if (!(await page.locator("#checkout-email").inputValue())) await page.locator("#checkout-email").fill(email);
  await page.locator("#fullName").fill("Store Test");
  await page.locator("#phone").fill("01001234567");
  await page.locator("#governorate").fill("Cairo");
  await page.locator("#city").fill("Nasr City");
  await page.locator("#street").fill("Test Street");
  await page.locator("#building").fill("12");
  const response = page.waitForResponse((entry) => entry.url().endsWith(api + "/orders") && entry.request().method() === "POST");
  await page.locator('button[form="checkout-form"]').click();
  const placed = await response;
  expect(placed.request().headers()["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/i);
  expect(placed.status()).toBe(201);
  await expect(page).toHaveURL(/\/checkout\/confirmation\?order=UP-/);
  return new URL(page.url()).searchParams.get("order")!;
}

async function signUp(page: Page, email: string, locale: Locale = "en") {
  await page.goto(`/${locale}/sign-up`);
  await page.locator("#name").fill("Store Test");
  await page.locator("#email").fill(email);
  await page.locator("#phone").fill("01001234567");
  await page.locator("#password").fill(password);
  await page.locator("#confirm").fill(password);
  await page.locator('[name="terms"]').check();
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(new RegExp(`/${locale}/(?:verify-email|account)$`));
  if (page.url().endsWith("/verify-email")) {
    await page.getByRole("link", { name: locale === "ar" ? "لاحقاً" : "Verify later" }).click();
  }
  await expect(page).toHaveURL(new RegExp(`/${locale}/account$`));
}

async function audit(page: Page, label: string) {
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const { axe } = window as typeof window & {
      axe: { run: () => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> };
    };
    return (await axe.run()).violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target) }));
  });
  console.log(label, JSON.stringify(violations));
  expect(violations.filter((issue) => ["serious", "critical"].includes(issue.impact)), label).toEqual([]);
}

test("seeded catalog browse, filter and search suggestions", async ({ page }) => {
  await page.goto("/en/shop");
  await expect(page.locator("main article")).toHaveCount(6);
  await page.getByRole("button", { name: /^Category/ }).click();
  await page.getByRole("option", { name: "Skin Care", exact: false }).click();
  await expect(page).toHaveURL(/category=skin-care/);
  await page.getByRole("button", { name: "Open search" }).click();
  await page.getByRole("combobox", { name: "Search" }).filter({ visible: true }).fill("cleanser");
  await page.getByRole("option", { name: /Daily Gel Cleanser/ }).click();
  await expect(page).toHaveURL(/daily-gel-cleanser/);
});

test("variant bag, UPPING10 quote, guest checkout and tracking", async ({ page }) => {
  await addProduct(page);
  await page.goto("/en/cart");
  await expect(page.getByText("Daily Gel Cleanser")).toBeVisible();
  await page.getByLabel(/promo/i).fill("UPPING10");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "UPPING10 applied" })).toBeVisible();
  await page.locator('a[href="/en/checkout"]').click();
  const order = await checkout(page, `guest-${Date.now()}@upping.test`);
  await page.locator("main").getByRole("link", { name: "Track order" }).click();
  await page.getByLabel("Order phone number").fill("01001234567");
  await page.getByRole("button", { name: "View status" }).click();
  await expect(page.locator("h2").filter({ hasText: order })).toBeVisible();
});

test("signup, sign-in, guest wishlist merge, signed checkout and order history", async ({ page }) => {
  const email = `account-${Date.now()}@upping.test`;
  await signUp(page, email);
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.goto("/en/shop");
  await page.getByRole("button", { name: /add to wishlist/i }).first().click();
  await page.goto("/en/sign-in");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  const merge = page.waitForResponse((response) => response.url().endsWith(api + "/me/wishlist") && response.request().method() === "PUT");
  await page.locator('form button[type="submit"]').click();
  expect((await merge).ok()).toBeTruthy();
  await page.goto("/en/wishlist");
  await expect(page.locator("main article")).toHaveCount(1);
  await addProduct(page);
  await page.goto("/en/account?section=profile");
  await page.getByLabel("Name", { exact: true }).fill("Updated Store Test");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Updated Store Test" })).toBeVisible();
  await page.goto("/en/cart");
  await expect(page.getByRole("group", { name: "Daily Gel Cleanser" }).getByText("1", { exact: true })).toBeVisible();
  await page.goto("/en/checkout");
  const order = await checkout(page, email);
  await page.goto("/en/account");
  await expect(page.getByRole("heading", { name: "Order history" })).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(order) })).toBeVisible();
  await expect(page.locator("main time")).toBeVisible();
});

for (const locale of ["en", "ar"] as const) {
  test(`seeded carousel uses arrows, dots, keyboard and responsive images (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${locale}`);
    const rtl = locale === "ar";
    const carousel = page.getByRole("region", { name: rtl ? "مختارات أوبينغ" : "Featured at Upping" });
    const next = carousel.getByRole("button", { name: rtl ? "الشريحة التالية" : "Next slide" });
    const prev = carousel.getByRole("button", { name: rtl ? "الشريحة السابقة" : "Previous slide" });
    const dot = (index: number) => carousel.getByRole("button", { name: rtl ? `عرض الشريحة ${index}` : `Go to slide ${index}` });
    await expect(page.locator("html")).toHaveAttribute("dir", rtl ? "rtl" : "ltr");
    await expect(dot(1)).toHaveAttribute("aria-current", "true");
    await expect.poll(() => carousel.locator("picture img").first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect.poll(() => carousel.locator("picture img").first().evaluate((image: HTMLImageElement) => image.currentSrc)).toContain("-mobile.webp");
    await next.click();
    await expect(dot(2)).toHaveAttribute("aria-current", "true");
    await next.press(rtl ? "ArrowLeft" : "ArrowRight");
    await expect(dot(3)).toHaveAttribute("aria-current", "true");
    await prev.click();
    await expect(dot(2)).toHaveAttribute("aria-current", "true");
    await dot(1).click();
    await expect(carousel.getByRole("link")).toHaveAttribute("href", `/${locale}/shop?category=skin-care`);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect.poll(() => carousel.locator("picture img").first().evaluate((image: HTMLImageElement) => image.currentSrc)).toContain("-desktop.webp");
  });
}

test("carousel autoplays, pauses and resumes with a native touch swipe", async ({ page }) => {
  await page.clock.install();
  await page.goto("/en");
  const carousel = page.getByRole("region", { name: "Featured at Upping" });
  const dot = (index: number) => carousel.getByRole("button", { name: `Go to slide ${index}` });
  await expect(carousel.getByRole("button", { name: "Pause slideshow" })).toBeVisible();
  await page.clock.runFor(6800);
  await expect(dot(2)).toHaveAttribute("aria-current", "true");
  await carousel.getByRole("button", { name: "Pause slideshow" }).click();
  await page.clock.runFor(7000);
  await expect(dot(2)).toHaveAttribute("aria-current", "true");
  await carousel.getByRole("button", { name: "Play slideshow" }).click();
  await page.mouse.click(4, 5);
  await page.mouse.move(2, 2);
  await page.clock.runFor(6800);
  await expect(dot(3)).toHaveAttribute("aria-current", "true");

  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  const y = Math.round((await carousel.boundingBox())!.y + 105);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 55, y }] });
  for (const x of [90, 145, 210, 270, 335]) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.clock.runFor(750);
  await expect(dot(2)).toHaveAttribute("aria-current", "true");
});

for (const pause of ["hover", "focus", "reduced motion", "hidden tab"] as const) {
  test(`carousel stops autoplay on ${pause} and resumes afterward`, async ({ page }) => {
    await page.clock.install();
    if (pause === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");
    const carousel = page.getByRole("region", { name: "Featured at Upping" });
    const dot = (index: number) => carousel.getByRole("button", { name: `Go to slide ${index}` });
    if (pause === "hover") await carousel.hover({ position: { x: 10, y: 10 } });
    if (pause === "focus") await dot(1).focus();
    if (pause === "hidden tab") await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(carousel.locator("[aria-live]")).toHaveAttribute("aria-live", "polite");
    await page.clock.runFor(7000);
    await expect(dot(1)).toHaveAttribute("aria-current", "true");
    if (pause === "reduced motion") {
      await expect(carousel.getByRole("button", { name: "Pause slideshow" })).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: "no-preference" });
    }
    if (pause === "hover") await page.mouse.move(2, 2);
    if (pause === "focus") await page.getByRole("link", { name: "Skip to content" }).focus();
    if (pause === "hidden tab") await page.evaluate(() => {
      Reflect.deleteProperty(document, "hidden");
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(carousel.locator("[aria-live]")).toHaveAttribute("aria-live", "off");
    await page.clock.runFor(6800);
    await expect(dot(2)).toHaveAttribute("aria-current", "true");
  });
}

for (const locale of ["en", "ar"] as const) {
  test(`seeded evidence, axe and overflow at 360, 390, 768 and 1280 (${locale})`, async ({ page }, testInfo) => {
    test.setTimeout(180_000);
    const email = `evidence-${locale}-${Date.now()}@upping.test`;
    await page.emulateMedia({ reducedMotion: "reduce" });
    await signUp(page, email, locale);
    await addProduct(page, locale);
    await page.goto(`/${locale}/checkout`);
    const order = await checkout(page, email);
    await addProduct(page, locale);
    const routes = {
      home: "", shop: "/shop", product: `/product/${product}`, cart: "/cart", checkout: "/checkout",
      confirmation: `/checkout/confirmation?order=${order}`, account: "/account",
    };
    const directory = process.env.STORE_EVIDENCE_DIR || testInfo.outputPath("screenshots");
    await mkdir(directory, { recursive: true });
    for (const width of [360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [name, path] of Object.entries(routes)) {
        await page.goto(`/${locale}${path}`);
        await expect(page.locator("main h1").first()).toBeAttached();
        if (name === "cart" || name === "checkout") await expect(page.getByText(locale === "ar" ? "جل التنظيف اليومي" : "Daily Gel Cleanser")).toBeVisible();
        const documentWidth = await page.evaluate(() => Math.max(document.body.scrollWidth, document.documentElement.scrollWidth));
        expect(documentWidth, `${locale} ${name} at ${width}`).toBeLessThanOrEqual(width);
        if (width === 390 || width === 1280) {
          await page.screenshot({ path: resolve(directory, `${locale}-${width}-${name}.png`), fullPage: true, animations: "disabled" });
        }
        await audit(page, `${locale} ${width} ${name}`);
      }
    }
  });
}
