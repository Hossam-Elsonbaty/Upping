type Brand = { slug: string; name: { en: string; ar: string } };

export function isPublicBrand(brand: Brand | null | undefined) {
  if (!brand) return false;
  const slug = brand.slug.trim().toLowerCase();
  const english = brand.name.en.trim().toLowerCase();
  const arabic = brand.name.ar.trim();
  return slug !== "unbranded" && english !== "unbranded" && arabic !== "بدون علامة تجارية";
}
