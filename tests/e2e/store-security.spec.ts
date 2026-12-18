import { mkdir, readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

type Locale = "en" | "ar";
type PickupMessage = { Kind: string; To: string; Locale: string; Detail?: string; Link?: string };
const password = "StoreSecurity-Test26";
const product = "daily-gel-cleanser";
const resolveModule = createRequire(resolve("package.json")).resolve;
const axePath = resolveModule("axe-core/axe.min.js", { paths: [resolveModule("jest-axe")] });
const apiOrigin = process.env.STORE_OTP_API_URL;
const mailbox = process.env.STORE_OTP_MAILBOX;
const jobsSecret = process.env.STORE_OTP_JOBS_SECRET;

function testEmail(kind: string) {
  return `s2-${kind}-${crypto.randomUUID()}@upping.test`;
}

async function deliveredMessage(email: string, kind: string): Promise<PickupMessage> {
  if (!apiOrigin || !mailbox || !jobsSecret || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(apiOrigin).hostname)) {
    throw new Error("Run these tests against a loopback API with a development pickup mailbox and jobs secret.");
  }
  let message: PickupMessage | undefined;
  const directory = mailbox;
  await expect.poll(async () => {
    const tick = await fetch(new URL("/internal/jobs/tick", apiOrigin), {
      method: "POST", headers: { "X-Upping-Jobs-Secret": jobsSecret },
    });
    expect(tick.status).toBe(200);
    const files = await readdir(directory).catch(() => []);
    for (const file of files.filter((name) => name.endsWith(".json")).sort().reverse()) {
      const record = JSON.parse(await readFile(resolve(directory, file), "utf8")) as PickupMessage;
      if (record.To === email && record.Kind === kind) {
        message = record;
        break;
      }
    }
    return Boolean(message);
  }, { timeout: 15000 }).toBe(true);
  return message!;
}

async function signUp(page: Page, email: string, locale: Locale) {
  await page.goto(`/${locale}/sign-up`);
  await page.locator("#name").fill("Store Security Test");
  await page.locator("#email").fill(email);
  await page.locator("#phone").fill("01001234567");
  await page.locator("#password").fill(password);
  await page.locator("#confirm").fill(password);
  await page.locator('[name="terms"]').check();
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(`/${locale}/verify-email`);
  await expect(page.locator("main")).toContainText(email);
}

async function submitCode(page: Page, code: string) {
  await page.locator("#verification-code").fill(code);
  await page.locator('main form button[type="submit"]').click();
}

async function requestReset(page: Page, email: string, locale: Locale) {
  await page.goto(`/${locale}/forgot-password`);
  await page.locator("#recovery-email").fill(email);
  await page.locator('main form button[type="submit"]').click();
  await expect(page).toHaveURL(`/${locale}/reset-password`);
}

async function guestCheckout(page: Page, email: string, locale: Locale) {
  const ar = locale === "ar";
  await page.goto(`/${locale}/product/${product}`);
  await page.getByRole("button", { name: ar ? "أضيفي للحقيبة" : "Add to bag" }).filter({ visible: true }).click();
  await page.goto(`/${locale}/checkout`);
  await page.locator("#checkout-email").fill(email);
  await page.locator("#fullName").fill("Store Security Test");
  await page.locator("#phone").fill("01001234567");
  await page.locator("#governorate").fill("Cairo");
  await page.locator("#city").fill("Nasr City");
  await page.locator("#street").fill("Test Street");
  await page.locator("#building").fill("10");
  await page.locator('button[form="checkout-form"]').click();
  await expect(page).toHaveURL(/\/checkout\/confirmation\?order=UP-/);
  await expect(page.locator("main")).toContainText(email);
  await expect(page.getByRole("main").getByRole("link", { name: ar ? "تتبع الطلب" : "Track order" })).toBeVisible();
  expect(new URL(page.url()).search).not.toContain(encodeURIComponent(email));
  return new URL(page.url()).searchParams.get("order")!;
}

test("signup verifies a delivered six-digit code, rejects a wrong code and shows the resend cooldown", async ({ page }) => {
  const email = testEmail("verify");
  await signUp(page, email, "en");
  await expect(page.getByRole("button", { name: "Resend code" })).toBeDisabled();
  await expect(page.getByText(/request a new code in/)).toBeVisible();
  const message = await deliveredMessage(email, "verification");
  expect(message.Detail).toMatch(/^\d{6}$/);
  await submitCode(page, message.Detail === "000000" ? "000001" : "000000");
  await expect(page.locator("#verification-code-error")).toHaveText("This code is incorrect or unavailable.");
  await submitCode(page, message.Detail!);
  await expect(page).toHaveURL("/en/account");
  await expect(page.getByRole("link", { name: "Enter verification code" })).toHaveCount(0);
});

test("password reset uses the delivered code and accepts the new password on sign-in", async ({ page }) => {
  const email = testEmail("reset");
  await signUp(page, email, "en");
  await page.getByRole("link", { name: "Verify later" }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await requestReset(page, email, "en");
  const message = await deliveredMessage(email, "password_reset");
  const next = "New-Store-Security-26";
  await expect(page.locator("#recovery-email")).toHaveValue(email);
  await page.locator("#reset-code").fill(message.Detail!);
  await page.locator("#new-password").fill(next);
  await page.locator("#confirm-new-password").fill(next);
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByRole("status")).toContainText("Password updated");
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator('main form button[type="submit"]').click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Check your email and password.");
  await page.locator("#password").fill(next);
  await page.locator('main form button[type="submit"]').click();
  await expect(page).toHaveURL("/en/account");
});

test("reviews stay blocked until email verification, then reach moderation", async ({ page }) => {
  const email = testEmail("review");
  await signUp(page, email, "en");
  await page.getByRole("link", { name: "Verify later" }).click();
  await expect(page.getByText("Verify your email.", { exact: true })).toBeVisible();
  await page.goto(`/en/product/${product}`);
  await expect(page.getByText("Verify your email before posting a review.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Submit review" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Resend code" })).toBeVisible();
  await page.clock.install();
  await page.clock.fastForward(61_000);
  await expect(page.getByRole("button", { name: "Resend code" })).toBeEnabled();
  const status = await page.evaluate(async (slug) => {
    const response = await fetch(`/api/store/v1/products/${slug}/reviews`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: 5, title: "Before verification", body: "Unverified review" }),
    });
    const body = await response.json();
    return { status: response.status, reason: body.error?.reason };
  }, product);
  expect(status).toEqual({ status: 403, reason: "email_not_verified" });
  const message = await deliveredMessage(email, "verification");
  await page.getByRole("link", { name: "Enter verification code" }).click();
  await submitCode(page, message.Detail!);
  await expect(page).toHaveURL("/en/account");
  await page.goto(`/en/product/${product}`);
  await page.locator("#review-title").fill("Verified shopper");
  await page.getByLabel("Review", { exact: true }).fill("Submitted after confirming my email.");
  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(page.getByRole("status")).toContainText("Your review was submitted for moderation.");
});

test("guest confirmation identifies the emailed receipt and links to tracking", async ({ page }) => {
  const email = testEmail("guest");
  const order = await guestCheckout(page, email, "en");
  await expect(page.getByText("We sent your receipt to", { exact: false })).toBeVisible();
  const message = await deliveredMessage(email, "confirmation");
  expect(message.Detail).toContain(order);
  expect(message.Link).toContain(encodeURIComponent(order));
  await page.reload();
  await expect(page.locator("main")).toContainText(email);
});

async function audit(page: Page, label: string, width: number) {
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)), label).toBeLessThanOrEqual(width);
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const { axe } = window as typeof window & {
      axe: { run: () => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> };
    };
    return (await axe.run()).violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target) }));
  });
  console.log(label, JSON.stringify(violations));
  expect(violations, label).toEqual([]);
}

for (const locale of ["en", "ar"] as const) {
  test(`OTP and confirmation layout, axe and screenshots (${locale})`, async ({ page }, info) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const directory = process.env.STORE_EVIDENCE_DIR || info.outputPath("screenshots");
    await mkdir(directory, { recursive: true });
    async function check(name: string) {
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
      for (const width of [360, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await audit(page, `${locale} ${width} ${name}`, width);
        if (width === 390 || width === 1280) {
          await page.screenshot({ path: resolve(directory, `${locale}-${width}-${name}.png`), fullPage: true, animations: "disabled" });
        }
      }
      await page.setViewportSize({ width: 390, height: 900 });
    }
    const email = testEmail(`evidence-${locale}`);
    await signUp(page, email, locale);
    await check("verify-email");
    await page.context().clearCookies();
    await page.goto(`/${locale}/forgot-password`);
    await check("forgot-password");
    await requestReset(page, email, locale);
    await check("reset-password");
    await guestCheckout(page, testEmail(`receipt-${locale}`), locale);
    await check("confirmation");
  });
}
