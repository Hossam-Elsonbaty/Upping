export type Badge = "BESTSELLER";
export interface ProductSize {
  id: string;
  label_en: string;
  label_ar: string;
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
  discountPercent?: number;
}

export type Brand = string;

export interface Product {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  tagline_en?: string;
  tagline_ar?: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  category: string;
  categoryName?: { en: string; ar: string };
  collections?: ("bundles-kits")[];
  brand: string;
  brandAr?: string;
  skinTypes: string[];
  sizes: ProductSize[];
  defaultSizeId?: string;
  badges: Badge[];
  inStock: boolean;
  ingredients: string[];
  ingredientsAr?: string[];
  maxPerOrder?: number;
  discountPercent?: number;
  createdAt: string;
  salesCount: number;
}

export function getDefaultSize(product: Product): ProductSize | undefined {
  return product.sizes.find((size) => size.id === product.defaultSizeId) ?? product.sizes[0];
}
