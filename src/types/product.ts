export type Badge = "BESTSELLER";
export type Brand =
  | "Upping Studio"
  | "Velour"
  | "Bloomlab"
  | "Aura Atelier"
  | "Rosewater Lab"
  | "Mallow Beauty"
  | "Lumière"
  | "Soft Ritual"
  | "Kindred Skin"
  | "Petal & Co."
  | "Sunday Muse";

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
  collections?: ("bundles-kits")[];
  brand: Brand;
  skinTypes: ("Dry" | "Oily" | "Combination" | "Sensitive")[];
  sizes: string[];
  badges: Badge[];
  inStock: boolean;
  ingredients: string[];
  createdAt: string;
  salesCount: number;
}
