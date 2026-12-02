import { expect, test } from "@playwright/test";

const routes = [
  "",
  "/shop",
  "/offers",
  "/best-sellers",
  "/product/velvet-lip-tint",
  "/cart",
  "/checkout",
  "/account",
  "/wishlist",
  "/sign-in",
  "/sign-up",
];

for (const locale of ["en", "ar"] as const) {
  test(`no horizontal overflow at mobile, tablet, and desktop on storefront routes (${locale})`, async ({ page }) => {
    test.setTimeout(120_000);
    const text = locale === "ar"
      ? { email: "البريد الإلكتروني", password: "كلمة المرور", signIn: "تسجيل الدخول" }
      : { email: "Email", password: "Password", signIn: "Sign in" };
    await page.goto(`/${locale}/sign-in`);
    await page.getByRole("textbox", { name: text.email }).fill("nour@example.com");
    await page.getByRole("textbox", { name: text.password }).fill("Secret123");
    await page.getByRole("button", { name: text.signIn }).click();
    await expect(page).toHaveURL(`/${locale}/account`);

    for (const width of [360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(`/${locale}${route}`);
        await expect(page.locator("main")).toBeVisible();

        const widths = await page.evaluate(() => ({
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
        }));
        const overflowingElements = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>("body *"))
          .map((element) => {
            const bounds = element.getBoundingClientRect();
            return { tag: element.tagName, className: typeof element.className === "string" ? element.className : "", left: Math.round(bounds.left), right: Math.round(bounds.right), width: Math.round(bounds.width) };
          })
          .filter((element) => element.right > window.innerWidth + 1 || element.left < -1)
          .slice(0, 10));
        expect(
          Math.max(widths.document, widths.body),
          `${locale}${route || "/"} at ${width}px overflow: ${JSON.stringify({ ...widths, overflowingElements })}`,
        ).toBeLessThanOrEqual(widths.viewport);
      }
    }
  });
}
