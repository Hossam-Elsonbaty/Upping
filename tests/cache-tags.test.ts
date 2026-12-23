import { describe, expect, it } from "vitest";
import { isProductSlug, resolveRevalidationTags } from "../src/lib/api/cache-tags";
import { isPublicBrand } from "../src/lib/api/brands";

describe("granular revalidation", () => {
  it("expires only the changed product, catalog and sitemap for a price change", () => {
    expect(resolveRevalidationTags(["product:rose-toner", "catalog", "sitemap"]))
      .toEqual(["product:rose-toner", "catalog", "sitemap"]);
  });
  it("keeps review changes scoped to their product", () => {
    expect(resolveRevalidationTags(["reviews:rose-toner", "product:rose-toner", "catalog"]))
      .toEqual(["reviews:rose-toner", "product:rose-toner", "catalog"]);
    expect(resolveRevalidationTags(["reviews:rose-toner"])).toEqual(["reviews:rose-toner"]);
  });
  it("expires all detail caches only for a catalog event without product IDs", () => {
    expect(resolveRevalidationTags(["products", "sitemap"])).toEqual(["catalog", "sitemap", "catalog:details"]);
    expect(resolveRevalidationTags(["catalog", "sitemap"])).toEqual(["catalog", "sitemap", "catalog:details"]);
  });
  it("rejects invalid and arbitrary tags", () => {
    for (const input of [null, [], ["product:"], ["product:../x"], ["other"], [42], ["reviews:UPPER"]])
      expect(resolveRevalidationTags(input)).toBeNull();
    expect(isProductSlug("daily-gel-cleanser")).toBe(true);
  });
});

describe("public brands", () => {
  it("excludes the reserved brand in either language", () => {
    expect(isPublicBrand({ slug: "unbranded", name: { en: "Unbranded", ar: "بدون علامة تجارية" } })).toBe(false);
    expect(isPublicBrand({ slug: "ordinary", name: { en: "Ordinary", ar: "عادية" } })).toBe(true);
  });
});
