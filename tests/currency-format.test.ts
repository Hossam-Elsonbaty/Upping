import { describe, expect, it } from "vitest";
import { CURRENCY, PRICE_NUMBERING_SYSTEM } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/i18n/format";

describe("currency formatting", () => {
  it("formats EGP with language-specific labels and Latin digits", () => {
    expect(CURRENCY).toBe("EGP");
    expect(PRICE_NUMBERING_SYSTEM).toBe("latn");

    expect(formatCurrency(1200, "en")).toBe("EGP 1,200");
    expect(formatCurrency(1200, "ar")).toBe("1,200 ج.م");
    expect(formatCurrency(1200.5, "en")).toBe("EGP 1,200.50");
    expect(formatCurrency(1200.5, "ar")).toBe("1,200.50 ج.م");
    expect(formatCurrency(99.99, "en")).toBe("EGP 99.99");
    expect(formatCurrency(1200, "en")).not.toMatch(/[\u0660-\u0669]/);
    expect(formatCurrency(1200, "ar")).not.toMatch(/[\u0660-\u0669]/);
  });
});
