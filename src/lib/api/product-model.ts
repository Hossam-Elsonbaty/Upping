import type { StoreSchema } from "./client";
import type { Product } from "@/types/product";
import { isPublicBrand } from "./brands";

export function toProduct(row: StoreSchema<"StoreProduct">): Product {
  const images = row.images.flatMap((image) => image.url ? [image.url] : []);
  return {
    id: row.id, slug: row.slug,
    name_en: row.name.en, name_ar: row.name.ar,
    description_en: row.description.en, description_ar: row.description.ar,
    tagline_en: row.tagline.en, tagline_ar: row.tagline.ar,
    brand: row.brand && isPublicBrand(row.brand) ? row.brand.name.en : "",
    brandAr: row.brand && isPublicBrand(row.brand) ? row.brand.name.ar : "",
    category: row.category.slug, categoryName: row.category.name,
    skinTypes: row.skinTypes, ingredients: row.ingredients.map((item) => item.en),
    ingredientsAr: row.ingredients.map((item) => item.ar),
    images: images.length ? images : [row.image].filter(Boolean),
    price: row.price, compareAtPrice: row.compareAtPrice ?? undefined,
    discountPercent: row.discountPercent, maxPerOrder: row.maxPerOrder,
    inStock: row.inStock, rating: row.ratingAverage, reviewCount: row.ratingCount,
    salesCount: row.salesCount, createdAt: row.createdAt, badges: [],
    defaultSizeId: row.variants.find((variant) => variant.isDefault)?.id,
    sizes: row.variants.map((variant) => ({
      id: variant.id, label_en: variant.label.en, label_ar: variant.label.ar,
      price: variant.price, compareAtPrice: variant.compareAtPrice ?? undefined,
      inStock: variant.inStock, discountPercent: variant.discountPercent,
    })),
  };
}
