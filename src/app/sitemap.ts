import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { unstable_cache } from "next/cache";
import { locales } from "@/lib/i18n/config";
import { getProducts } from "@/lib/api/products";

const getSitemapSlugs = unstable_cache(async () => {
  const first = await getProducts({ page: 1, limit: 48 });
  const slugs = first.items.map((product) => product.slug);
  for (let page = 2; page <= first.pages; page += 8) {
    const batch = await Promise.all(Array.from({ length: Math.min(8, first.pages - page + 1) }, (_, index) =>
      getProducts({ page: page + index, limit: 48 })));
    slugs.push(...batch.flatMap((result) => result.items.map((product) => product.slug)));
  }
  return slugs;
}, ["store-sitemap-slugs"], { tags: ["products"], revalidate: 3600 });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const slugs = await getSitemapSlugs();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const route of ["", "/shop", "/offers", "/best-sellers"]) {
      entries.push({ url: base + "/" + locale + route, changeFrequency: "weekly" });
    }
    for (const slug of slugs) {
      entries.push({ url: base + "/" + locale + "/product/" + slug, changeFrequency: "monthly" });
    }
  }
  return entries;
}
