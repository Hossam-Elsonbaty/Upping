import test from "node:test";
import assert from "node:assert/strict";
import { privacyFindings } from "../src/lib/api/privacy.mjs";
test("public variant SKU is allowed", () => {
  assert.deepEqual(privacyFindings({ items: [{ variants: [{ sku: "PUBLIC-001" }] }] }, "/products"), []);
});
for (const key of ["cost", "unitCost", "tierPrices", "quantityOnHand", "stockQuantity", "importData", "unrecognizedField"]) {
  test("rejects " + key, () => {
    assert.ok(privacyFindings({ items: [{ variants: [{ [key]: 12 }] }] }, "/products").length);
  });
}
test("rejects private values in public strings", () => {
  assert.ok(privacyFindings({ items: [{ variants: [{ sku: "unit cost: 12" }] }] }, "/products").length);
});
test("rejects undocumented endpoints", () => {
  assert.ok(privacyFindings({}, "/unknown").length);
});
