import { expect, test, type Page } from "@playwright/test";

async function submit(page: Page, button: string, endpoint: string, action: string, status: number) {
  const response = page.waitForResponse((entry) =>
    entry.request().method() === "POST" && new URL(entry.url()).pathname === `/api/store/v1/${endpoint}`);
  await page.locator(button).click();
  const result = await response;
  expect(result.request().headers()["x-turnstile-token"]).toBe(`fixture-token-${action}`);
  expect(result.status()).toBe(status);
}

async function stubTurnstile(page: Page) {
  const requests: string[] = [];
  // The local API runs in Development. This isolates the browser callback and token forwarding
  // while retaining real storefront mutations and leaving live server verification to the backend.
  await page.route("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", (route) => {
    requests.push(route.request().url());
    return route.fulfill({
    contentType: "application/javascript",
    body: `{
      let next = 0;
      const widgets = new Map();
      window.turnstile = {
        render(container, options) {
          const id = String(++next);
          widgets.set(id, { container, options });
          container.dataset.renderedAction = options.action;
          container.style.minHeight = "140px";
          setTimeout(() => { if (widgets.has(id)) options.callback("fixture-token-" + options.action); }, 0);
          return id;
        },
        remove(id) {
          const widget = widgets.get(id);
          if (widget) {
            delete widget.container.dataset.renderedAction;
            widget.container.style.removeProperty("min-height");
          }
          widgets.delete(id);
        },
        reset(id) { const widget = widgets.get(id); if (widget) widget.options.callback("fixture-token-" + widget.options.action); }
      };
    }`,
    });
  });
  return requests;
}

test("the widget waits for form focus or for the newsletter to scroll into view", async ({ page }) => {
  const requests = await stubTurnstile(page);
  await page.goto("/en/sign-in");
  await page.waitForLoadState("networkidle");
  expect(requests).toHaveLength(0);
  await expect(page.locator("[data-turnstile-action]")).toHaveCount(0);
  await page.locator("#email").focus();
  await expect(page.locator("[data-rendered-action=login]")).toBeVisible();
  expect(requests).toHaveLength(1);

  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  expect(requests).toHaveLength(1);
  await expect(page.locator("[data-turnstile-action]")).toHaveCount(0);
  await page.locator("#newsletter-email").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-rendered-action=newsletter]")).toBeVisible();
  expect(requests).toHaveLength(2);
});

test("the configured widget forwards action tokens from all five storefront forms", async ({ page }) => {
  await stubTurnstile(page);
  const email = `turnstile-${crypto.randomUUID()}@upping.test`;
  const password = "Turnstile-Local-Test-26";
  await page.goto("/en/sign-up");
  await page.locator("#name").fill("Turnstile Test");
  await expect(page.locator("[data-rendered-action=register]")).toBeVisible();
  await page.locator("#email").fill(email);
  await page.locator("#phone").fill("01001234567");
  await page.locator("#password").fill(password);
  await page.locator("#confirm").fill(password);
  await page.locator('[name="terms"]').check();
  await submit(page, 'main form button[type="submit"]', "auth/register", "register", 201);
  await expect(page).toHaveURL("/en/verify-email");
  await page.context().clearCookies();

  await page.goto("/en/sign-in");
  await page.locator("#email").fill(email);
  await expect(page.locator("[data-rendered-action=login]")).toBeVisible();
  await page.locator("#password").fill(password);
  await submit(page, 'main form button[type="submit"]', "auth/login", "login", 200);
  await expect(page).toHaveURL("/en/account");

  await page.goto("/en/product/daily-gel-cleanser");
  await page.getByRole("button", { name: "Add to bag" }).filter({ visible: true }).click();
  await page.goto("/en/checkout");
  await expect(page.locator('button[form="checkout-form"]')).toBeEnabled();
  await page.locator("#checkout-email").focus();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("[data-turnstile-action=guest_checkout]")).toHaveCount(0);
  await page.context().clearCookies();

  await page.goto("/en/forgot-password");
  await page.locator("#recovery-email").fill(email);
  await expect(page.locator("[data-rendered-action=forgot_password]")).toBeVisible();
  await submit(page, 'main form button[type="submit"]', "auth/forgot-password", "forgot_password", 204);
  await expect(page).toHaveURL("/en/reset-password");

  await page.goto("/en");
  await page.locator("#newsletter-email").fill(email);
  await expect(page.locator("[data-rendered-action=newsletter]")).toBeAttached();
  await submit(page, 'form:has(#newsletter-email) button[type="submit"]', "newsletter", "newsletter", 204);

  await page.goto("/en/checkout");
  await page.locator("#checkout-email").fill(email);
  await expect(page.locator("[data-rendered-action=guest_checkout]")).toBeVisible();
  await page.locator("#fullName").fill("Turnstile Test");
  await page.locator("#phone").fill("01001234567");
  await page.locator("#governorate").fill("Cairo");
  await page.locator("#city").fill("Nasr City");
  await page.locator("#street").fill("Test Street");
  await page.locator("#building").fill("10");
  await submit(page, 'button[form="checkout-form"]', "orders", "guest_checkout", 201);
  await expect(page).toHaveURL(/\/checkout\/confirmation\?order=UP-/);
});
