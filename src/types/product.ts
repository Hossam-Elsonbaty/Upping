export type Badge = "NEW" | "BESTSELLER" | "CULT FAVORITE";

export interface Product {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  category: "Lips" | "Face" | "Eyes" | "Skincare";
  sizes: string[];
  badges: Badge[];
  inStock: boolean;
  ingredients: string[];
}
