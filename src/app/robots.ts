import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/ar/cart", "/en/cart", "/ar/checkout", "/en/checkout", "/ar/account", "/en/account", "/ar/wishlist", "/en/wishlist", "/ar/sign-in", "/en/sign-in", "/ar/sign-up", "/en/sign-up"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
