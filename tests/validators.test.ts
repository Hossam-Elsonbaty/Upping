import { describe, expect, it } from "vitest";
import { isValidEmail, isValidPhone } from "@/lib/utils/validators";

describe("form validators", () => {
  it("trims and validates email and phone values", () => {
    expect(isValidEmail("  user@example.com ")).toBe(true);
    expect(isValidEmail("user@")).toBe(false);
    expect(isValidPhone("+1 (555) 123-4567")).toBe(true);
    expect(isValidPhone("phone")).toBe(false);
  });
});
