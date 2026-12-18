import { resolve } from "node:path";
import { test, expect, type Page } from "@playwright/test";

type AxeViolation = {
  id: string;
  impact: string | null;
  description: string;
  nodes: Array<{ target: string[] }>;
};

type AxeResults = { violations: AxeViolation[] };
type WindowWithAxe = Window & { axe?: { run: (context: Document) => Promise<AxeResults> } };

const axeScriptPath = resolve(process.cwd(), "node_modules", "jest-axe", "node_modules", "axe-core", "axe.min.js");

async function audit(page: Page, label: string) {
  await page.addScriptTag({ path:axeScriptPath });
  const violations = await page.evaluate(async () => {
    const axe = (window as WindowWithAxe).axe;
    if (!axe) throw new Error("axe-core did not load");
    const results = await axe.run(document);
    return results.violations;
  });
  const serious = violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
  const summary = violations.map((violation) => `${violation.id} (${violation.impact ?? "unknown"})`).join(", ");
  console.log(`${label}: ${violations.length} axe violations (${serious.length} serious/critical)${summary ? ` — ${summary}` : ""}`);
  expect(serious, `${label}: ${JSON.stringify(serious)}`).toEqual([]);
}

for (const locale of ["en", "ar"] as const) {
  test(`axe storefront and error states (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${locale}`);
    await audit(page, `${locale} home`);

    await page.getByRole("button", { name: locale === "en" ? "Open search" : "فتح البحث" }).click();
    const search = page.getByRole("combobox", { name: locale === "en" ? "Search" : "بحث" });
    await search.fill(locale === "en" ? "Velvet" : "مخملية");
    await expect(page.getByRole("option").first()).toBeVisible();
    await expect(page.getByRole("listbox", { name: locale === "en" ? "Search suggestions" : "اقتراحات البحث" })).toBeVisible();
    await audit(page, `${locale} search suggestions`);
    await page.keyboard.press("Escape");

    await page.goto(`/${locale}/shop`);
    await audit(page, `${locale} shop`);
    await page.getByRole("button", { name: locale === "en" ? /^Category/ : /^الفئة/ }).click();
    await audit(page, `${locale} category dropdown`);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: locale === "en" ? /^Brand/ : /^العلامة التجارية/ }).click();
    await audit(page, `${locale} brand dropdown`);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: locale === "en" ? /^Price/ : /^السعر/ }).click();
    await audit(page, `${locale} price dropdown`);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: locale === "en" ? /^Sort/ : /^ترتيب/ }).click();
    await audit(page, `${locale} sort dropdown`);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: locale === "en" ? "Open filters" : "فتح عوامل التصفية" }).click();
    await audit(page, `${locale} filter sheet`);
    await page.goto(`/${locale}/offers`);
    await audit(page, `${locale} offers`);
    await page.goto(`/${locale}/best-sellers`);
    await audit(page, `${locale} best sellers`);

    await page.goto(`/${locale}/product/velvet-lip-tint`);
    await audit(page, `${locale} product`);
    const addToBag = page.getByRole("button", { name:locale === "ar" ? "أضيفي للحقيبة" : "Add to bag" }).last();
    await addToBag.focus();
    await page.keyboard.press("Enter");
    await audit(page, `${locale} add-to-bag toast`);
    await page.locator(`.mobile-tab-bar a[href="/${locale}/cart"]`).click();
    await audit(page, `${locale} cart`);
    await page.locator(`a[href="/${locale}/checkout"]`).first().click();
    await audit(page, `${locale} checkout`);
    await page.locator('button[form="checkout-form"]').click();
    await audit(page, `${locale} checkout validation errors`);

    await page.goto(`/${locale}/account`);
    await audit(page, `${locale} account`);
    await page.goto(`/${locale}/sign-in`);
    await page.locator("form button[type=submit]").click();
    await audit(page, `${locale} sign-in validation errors`);
    await page.goto(`/${locale}/sign-up`);
    await page.locator("form button[type=submit]").click();
    await audit(page, `${locale} sign-up validation errors`);
  });
}
