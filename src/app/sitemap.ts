import { notFound } from "next/navigation";
import { isStagingEnvironment } from "@/lib/app-env";
import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { unstable_cache } from "next/cache";
import { locales } from "@/lib/i18n/config";
import { mockMode, queryString, type StoreSchema } from "@/lib/api/client";
import { serverStore } from "@/lib/api/server";
import { products } from "@/mocks/products";

const getSitemapSlugs = unstable_cache(async () => {
  if (mockMode) return products.map((product) => product.slug);
  const slugs: string[] = [];
  const cursors = new Set<string>();
  let cursor: string | undefined;
  do {
    const page: StoreSchema<"SitemapProducts"> = await serverStore(
      "/sitemap/products" + queryString({ limit: 2000, cursor }), ["sitemap"]);
    slugs.push(...page.slugs);
    if (!page.nextCursor) break;
    if (cursors.has(page.nextCursor)) throw new Error("Repeated sitemap cursor");
    cursors.add(page.nextCursor);
    cursor = page.nextCursor;
  } while (cursor);
  return slugs;
}, ["store-sitemap-slugs-v2"], { tags: ["sitemap"], revalidate: 3600 });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isStagingEnvironment()) notFound();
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
