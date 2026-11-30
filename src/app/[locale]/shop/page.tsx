import { Suspense } from "react";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getProducts } from "@/lib/api/products";
import { ShopClient } from "@/components/shop/ShopClient";

export default async function ShopPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const query = await searchParams;
  const category = typeof query.category === "string" ? query.category : undefined;
  const sort = typeof query.sort === "string" ? query.sort : undefined;
  const page = typeof query.page === "string" ? Number(query.page) : 1;
  const [{ items }, dictionary] = await Promise.all([getProducts({ category, sort, page }), getDictionary(locale)]);
  return <Suspense><ShopClient locale={locale} products={items} dictionary={dictionary} /></Suspense>;
}
