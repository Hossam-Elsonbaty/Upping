const forbidden = /^(sku|barcode|cost|costprice|unitcost|purchaseprice|landedcost|wholesaleprice|tierprices?|pricelists?|onhand|quantityonhand|stockquantity|stocklevel|availablequantity|inventoryquantity|reorderlevel)$/i;

export function privacyFindings(value, path = "$") {
  if (Array.isArray(value)) return value.flatMap((item, index) => privacyFindings(item, path + "[" + index + "]"));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => {
      const child = path + "." + key;
      const normalized = key.replace(/[^a-z0-9]/gi, "");
      return [...(forbidden.test(normalized) ? [child] : []), ...privacyFindings(item, child)];
    });
  }
  if (typeof value === "string" && /\b(?:internal\s*(?:sku|cost)|on[ -]?hand\s*[:=]|tier\s*price\s*[:=])/i.test(value)) return [path];
  return [];
}

