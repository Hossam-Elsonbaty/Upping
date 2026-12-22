import contract from "./store-response-schema.json" with { type: "json" };

const privateField = /^(?:.*cost.*|.*(?:tier|wholesale|pharmacy|retail|vip|pricelist).*|.*(?:onhand|stockquantity|stocklevel|inventoryquantity|availablequantity|reorderlevel|quantityonhand).*|.*(?:import|spreadsheet|workbook|rowversion|barcode).*)$/i;
const privateValue = /\b(?:internal\s*(?:cost|tier)|(?:unit\s*cost|on[ -]?hand|tier\s*price|import\s*row)\s*[:=])/i;
const routes = Object.keys(contract.paths).sort((a, b) =>
  (a.match(/\{/g)?.length || 0) - (b.match(/\{/g)?.length || 0) || b.length - a.length);

function responseSchema(endpoint, method, status) {
  const pathname = new URL(endpoint, "https://store.invalid").pathname;
  const fullPath = pathname.startsWith("/api/store/v1") ? pathname : "/api/store/v1" + pathname;
  const route = routes.find((pattern) => {
    const expression = pattern.split("/").map((part) =>
      part.startsWith("{") ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("/");
    return new RegExp("^" + expression + "$").test(fullPath);
  });
  return route && contract.paths[route][method.toUpperCase()]?.[String(status)];
}

export function privacyFindings(value, endpoint, method = "GET", status = 200) {
  const schema = responseSchema(endpoint, method, status);
  if (!schema) return ["$: undocumented response"];
  const permitsQuantity = /\/(?:checkout|orders|me\/orders)(?:\/|\?|$)/i.test(endpoint);
  function inspect(item, current, path) {
    if (current?.$ref) current = contract.schemas[current.$ref.split("/").at(-1)];
    if (!current || current === true) return item && typeof item === "object" ? [path + ": undocumented object"] : [];
    if (item === null) return [];
    if (current.allOf) return current.allOf.flatMap((part) => inspect(item, part, path));
    const alternatives = current.anyOf || current.oneOf;
    if (alternatives) return alternatives.map((part) => inspect(item, part, path)).sort((a, b) => a.length - b.length)[0] || [];
    if (Array.isArray(item)) return item.flatMap((entry, index) => inspect(entry, current.items, path + "[" + index + "]"));
    if (typeof item === "object") {
      return Object.entries(item).flatMap(([key, entry]) => {
        const child = path + "." + key;
        const normalized = key.replace(/[^a-z0-9]/gi, "");
        if (privateField.test(normalized) || (normalized.toLowerCase() === "quantity" && !permitsQuantity)) return [child + ": private field"];
        const childSchema = current.properties?.[key] || current.additionalProperties;
        if (!childSchema || childSchema === true) return [child + ": field outside allowlist"];
        return inspect(entry, childSchema, child);
      });
    }
    return typeof item === "string" && privateValue.test(item) ? [path + ": private value"] : [];
  }
  return inspect(value, schema, "$");
}

