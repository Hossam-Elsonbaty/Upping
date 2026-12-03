import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("animationstart", (event) => {
      if (event.animationName === "storefront-reveal" && event.target instanceof Element) {
        event.target.setAttribute("data-test-reveal-opacity", getComputedStyle(event.target).opacity);
      }
    });
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args: Parameters<Element["animate"]>) {
      const animation = animate.apply(this, args);
      if (this.id === "main-content") {
        const count = Number(this.getAttribute("data-test-page-entries") ?? 0);
        this.setAttribute("data-test-page-entries", String(count + 1));
        void animation.ready.then(() => {
          this.setAttribute("data-test-route-opacity", getComputedStyle(this).opacity);
        }, () => {});
      }
      return animation;
    };
  });
});

test("storefront motion plays as content enters and after navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");

  const offers = page.getByRole("heading", { name: "New offers", exact: true });
  await expect(offers).toHaveAttribute("data-motion-pending", "");
  await offers.scrollIntoViewIfNeeded();
  await expect(offers).toHaveAttribute("data-motion-entered", "scroll");
  await expect.poll(async () => Number(await offers.getAttribute("data-test-reveal-opacity") ?? 1)).toBeLessThan(0.65);

  const shop = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Shop" });
  await shop.click();
  await expect(page).toHaveURL("/en/shop");
  await expect(page.getByRole("main")).toHaveAttribute("data-test-page-entries", "1");
  await expect.poll(async () => Number(await page.getByRole("main").getAttribute("data-test-route-opacity") ?? 1)).toBeLessThan(0.65);
  const card = page.locator(".product-card").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute("data-motion-entered", /^(scroll)?$/);
  const image = page.locator(".product-card-image").first();
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveAttribute("data-motion-entered", /^(scroll)?$/);
});

test("reduced motion skips the page transition and scroll effects", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ar");
  await page.getByRole("navigation", { name: "التنقل الرئيسي" }).getByRole("link", { name: "المتجر" }).click();
  await expect(page).toHaveURL("/ar/shop");

  const heading = page.getByRole("heading", { level: 1 });
  const image = page.locator(".product-card-image").first();
  await image.scrollIntoViewIfNeeded();
  await expect(heading).toHaveCSS("animation-name", "none");
  await expect(image).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("main")).not.toHaveAttribute("data-test-page-entries");
});
