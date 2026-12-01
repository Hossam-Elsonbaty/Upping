import { describe, expect, it } from "vitest";
import { normalizeSearchText, searchCatalog } from "@/lib/api/products";

describe("catalog search", () => {
  it("normalizes Arabic alef, diacritics, ta marbuta, and ya variants", () => {
    expect(normalizeSearchText("إِحْمَرَ أَحْمَر آ ا ة ه ى ي")).toBe("احمر احمر ا ا ه ه ي ي");
  });

  it("matches products and brands without case sensitivity", () => {
    const results = searchCatalog("vElOuR");
    expect(results.brands).toContain("Velour");
    expect(results.products.length).toBeGreaterThan(0);
    expect(results.products.every((product) => product.brand === "Velour")).toBe(true);
  });

  it("matches Arabic product names after normalization", () => {
    expect(searchCatalog("احمر خدود كريمي مضيء").products.map((product) => product.slug)).toContain("glow-cream-blush");
  });
});
