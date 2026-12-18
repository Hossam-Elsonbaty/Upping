import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { getProducts } from "@/lib/api/products";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const first = await getProducts({ page: 1, limit: 48 });
  const rest = await Promise.all(Array.from({ length: Math.max(0, first.pages - 1) }, (_, index) =>
    getProducts({ page: index + 2, limit: 48 })));
  const products = [first, ...rest].flatMap((page) => page.items);
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = ["", "/shop", "/offers", "/best-sellers", "/sign-in", "/sign-up", "/account", "/wishlist", "/cart", "/checkout"];
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const route of routes) {
      if (!["/cart", "/checkout", "/account", "/wishlist", "/sign-in", "/sign-up"].includes(route)) {
        entries.push({ url: `${base}/${locale}${route}`, changeFrequency: "weekly", priority: route === "" ? 1 : 0.8 });
      }
    }
    for (const product of products) {
      entries.push({ url: `${base}/${locale}/product/${product.slug}`, changeFrequency: "monthly", priority: 0.7 });
    }
  }
  return entries;
}
