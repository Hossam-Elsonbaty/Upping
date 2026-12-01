import { describe, expect, it } from "vitest";
import { CURRENCY, PRICE_NUMBERING_SYSTEM } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/i18n/format";

describe("currency formatting", () => {
  it("uses EGP and Latin digits in English and Arabic", () => {
    expect(CURRENCY).toBe("EGP");
    expect(PRICE_NUMBERING_SYSTEM).toBe("latn");

    for (const locale of ["en", "ar"] as const) {
      const formatted = formatCurrency(1200, locale);
      expect(formatted).toContain("EGP");
      expect(formatted).toContain("1,200");
      expect(formatted).not.toMatch(/[\u0660-\u0669]/);
    }
  });
});
