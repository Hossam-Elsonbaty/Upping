const contentTags = ["banners", "announcements", "config"];
const simpleTags = new Set(["catalog", "sitemap", "content", "banners", "announcements", "config", "products", "categories", "offers"]);

export function isProductSlug(slug: string) {
  return slug.length > 0 && slug.length <= 150 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function resolveRevalidationTags(input: unknown): string[] | null {
  if (!Array.isArray(input) || !input.length || input.length > 1000 ||
      input.some((tag: unknown) => typeof tag !== "string" ||
        !(simpleTags.has(tag) || /^(product|reviews):/.test(tag) && isProductSlug(tag.slice(tag.indexOf(":") + 1))))) return null;
  const requested = input as string[];
  const tags = new Set<string>();
  const hasProduct = requested.some((tag) => tag.startsWith("product:"));
  for (const tag of requested) {
    if (tag === "content") contentTags.forEach((item) => tags.add(item));
    else if (["products", "categories", "offers", "catalog"].includes(tag)) tags.add("catalog");
    else tags.add(tag);
  }
  // A catalog event without product IDs can affect every detail, such as a stock or offer update.
  if (tags.has("catalog") && !hasProduct) tags.add("catalog:details");
  return [...tags];
}
