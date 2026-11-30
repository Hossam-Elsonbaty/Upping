import { products } from "@/mocks/products";
import type { Product } from "@/types/product";

export interface ProductParams { category?: string; sort?: string; page?: number; query?: string }

export async function getProducts(params: ProductParams = {}): Promise<{ items: Product[]; total: number }> {
  let items = [...products];
  if (params.category) items = items.filter((item) => item.category === params.category);
  if (params.query) {
    const query = params.query.toLowerCase();
    items = items.filter((item) => `${item.name_en} ${item.name_ar}`.toLowerCase().includes(query));
  }
  if (params.sort === "price-low") items.sort((a, b) => a.price - b.price);
  if (params.sort === "price-high") items.sort((a, b) => b.price - a.price);
  if (params.sort === "rating") items.sort((a, b) => b.rating - a.rating);
  const page = params.page || 1;
  return { items: items.slice(0, page * 8), total: items.length };
}

export async function getProduct(slug: string) {
  return products.find((item) => item.slug === slug) || null;
}
