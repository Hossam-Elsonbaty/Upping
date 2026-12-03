import { describe, expect, it } from "vitest";
import { getCollectionProducts, getProducts } from "@/lib/api/products";
import { products } from "@/mocks/products";

describe("collection product ordering", () => {
  it("limits offers to discounted products ordered by discount percentage", () => {
    const offers = getCollectionProducts("offers");
    expect(offers.length).toBeGreaterThan(0);
    expect(offers.every((product) => Boolean(product.compareAtPrice))).toBe(true);
    expect(offers.map((product) => 1 - product.price / (product.compareAtPrice || product.price)))
      .toEqual([...offers].map((product) => 1 - product.price / (product.compareAtPrice || product.price)).sort((a, b) => b - a));
  });

  it("orders best sellers by sales count and shop Newest by createdAt", async () => {
    const bestSellers = getCollectionProducts("best-sellers");
    expect(bestSellers.map((product) => product.salesCount))
      .toEqual([...bestSellers].map((product) => product.salesCount).sort((a, b) => b - a));

    const { items } = await getProducts({ sort: "newest" });
    const newest = [...products].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    expect(items[0].id).toBe(newest[0].id);
    expect(Date.parse(items[0].createdAt)).toBeGreaterThan(Date.parse(items[1].createdAt));
  });

  it("filters the Bundles & Kits collection using its renamed slug", async () => {
    const { items } = await getProducts({ category: "bundles-kits" });
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((product) => product.collections?.includes("bundles-kits"))).toBe(true);
  });
});
