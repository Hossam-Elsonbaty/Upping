import { mockMode, queryString, storeRequest, type StoreSchema } from "./client";
import { toProduct } from "./product-model";
import { isPublicBrand } from "./brands";

export async function lookupProducts(ids: string[], signal?: AbortSignal) {
  if (mockMode) {
    const { products } = await import("@/mocks/products");
    return ids.flatMap((id) => products.find((product) => product.id === id) ?? []);
  }
  if (!ids.length) return [];
  const valid = ids.filter((id) => /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id));
  if (!valid.length) return [];
  const body: StoreSchema<"LookupInput"> = { ids: valid.slice(0, 100) };
  const rows = await storeRequest<StoreSchema<"StoreProduct">[]>("/products/lookup", { method: "POST", body, signal });
  return rows.map(toProduct);
}

export async function suggest(query: string, signal?: AbortSignal) {
  if (!query) return { products: [], brands: [], categories: [] };
  if (mockMode) {
    const { searchCatalog } = await import("./mock-products");
    const results = searchCatalog(query);
    return { products: results.products, categories: [], brands: results.brands.map((name) => ({ slug: name, name: { en: name, ar: name } })) };
  }
  const result = await storeRequest<StoreSchema<"SuggestionResponse">>(`/search/suggest${queryString({ q: query })}`, { signal });
  return { products: result.products.map(toProduct), brands: result.brands.filter(isPublicBrand), categories: result.categories };
}
