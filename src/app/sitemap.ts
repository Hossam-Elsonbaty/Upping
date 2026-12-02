import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { products } from "@/mocks/products";

export default function sitemap(): MetadataRoute.Sitemap {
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
