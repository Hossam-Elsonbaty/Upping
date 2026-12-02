import { brands, products } from "@/mocks/products";
import type { Brand, Product } from "@/types/product";

export interface ProductParams { category?: string; brands?: string[]; sort?: string; page?: number; query?: string }
export type CollectionKind = "offers" | "best-sellers";

function discountPercent(product: Product) {
  return product.compareAtPrice ? 1 - product.price / product.compareAtPrice : 0;
}

export function getCollectionProducts(collection: CollectionKind, catalog: Product[] = products): Product[] {
  const items = collection === "offers"
    ? catalog.filter((item) => Boolean(item.compareAtPrice))
    : [...catalog];
  return items.sort((a, b) => collection === "offers"
    ? discountPercent(b) - discountPercent(a)
    : b.salesCount - a.salesCount);
}

export function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ىئ]/g, "ي")
    .toLowerCase()
    .trim();
}

export function matchesProductSearch(product: Product, normalizedQuery: string) {
  return [product.name_en, product.name_ar, product.brand, product.category]
    .some((value) => normalizeSearchText(value).includes(normalizedQuery));
}

export function searchCatalog(query: string, catalog: Product[] = products): { brands: Brand[]; products: Product[] } {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return { brands: [], products: [] };

  const matchingBrands = brands.filter((brand) => normalizeSearchText(brand).includes(normalizedQuery));
  const matchingProducts = catalog.filter((product) => matchesProductSearch(product, normalizedQuery));
  return { brands: matchingBrands, products: matchingProducts };
}

export async function getProducts(params: ProductParams = {}): Promise<{ items: Product[]; total: number }> {
  let items = [...products];
  if (params.category) items = items.filter((item) => params.category === "bundles-kits"
    ? item.collections?.includes("bundles-kits")
    : item.category === params.category);
  if (params.brands?.length) items = items.filter((item) => params.brands?.includes(item.brand));
  if (params.query) {
    const query = normalizeSearchText(params.query);
    items = items.filter((item) => matchesProductSearch(item, query));
  }
  if (params.sort === "price-low") items.sort((a, b) => a.price - b.price);
  if (params.sort === "price-high") items.sort((a, b) => b.price - a.price);
  if (params.sort === "rating") items.sort((a, b) => b.rating - a.rating);
  if (params.sort === "offers") items = items.filter((item) => Boolean(item.compareAtPrice)).sort((a, b) => discountPercent(b) - discountPercent(a));
  if (params.sort === "newest" || params.sort === "new") items.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return { items, total: items.length };
}

export async function getProduct(slug: string) {
  return products.find((item) => item.slug === slug) || null;
}
