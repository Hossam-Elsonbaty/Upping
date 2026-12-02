import type { Locale } from "@/lib/i18n/config";

export const BUNDLES_KITS_CATEGORY = "bundles-kits";
export const SHOP_CATEGORIES = ["Lips", "Face", "Eyes", "Skincare", BUNDLES_KITS_CATEGORY] as const;

export function getCategoryLabel(category: string, locale: Locale) {
  const labels: Record<string, { en: string; ar: string }> = {
    Lips: { en: "Lips", ar: "شفاه" },
    Face: { en: "Face", ar: "وجه" },
    Eyes: { en: "Eyes", ar: "عيون" },
    Skincare: { en: "Skincare", ar: "العناية بالبشرة" },
    [BUNDLES_KITS_CATEGORY]: { en: "Bundles & Kits", ar: "الباقات والمجموعات" },
  };
  const label = labels[category];
  return label ? label[locale] : category;
}
