import { expect, test } from "@playwright/test";
import sharp from "sharp";

for (const locale of ["en", "ar"]) {
  test(`social metadata and email assets (${locale})`, async ({ page, request }) => {
    await page.goto(`/${locale}`);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0F2B21");
    const manifestLink = page.locator('link[rel="manifest"]');
    await expect(manifestLink).toHaveAttribute("href", "/manifest.webmanifest");
    const manifest = await request.get("/manifest.webmanifest");
    expect(manifest.ok()).toBeTruthy();
    expect(await manifest.json()).toMatchObject({
      theme_color: "#0F2B21",
      background_color: "#EAE4D5",
    });

    for (const [prefix, attribute] of [["og", "property"], ["twitter", "name"]]) {
      const image = page.locator(`meta[${attribute}="${prefix}:image"]`);
      await expect(image).toHaveCount(1);
      const url = new URL((await image.getAttribute("content"))!);
      const response = await request.get(url.pathname + url.search);
      expect(response.ok()).toBeTruthy();
      const metadata = await sharp(await response.body()).metadata();
      expect(metadata).toMatchObject({ format: "png", width: 1200, height: 630 });
    }
  });
}

test("email wordmarks are optimized 480px PNGs", async ({ request }) => {
  for (const color of ["green", "beige"]) {
    const response = await request.get(`/brand/email/upping-logo-${color}.png`);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["content-type"]).toContain("image/png");
    const body = await response.body();
    expect(await sharp(body).metadata()).toMatchObject({ format: "png", width: 480, height: 219, hasAlpha: true });
    expect(body.length).toBeLessThan(50_000);
  }
});
