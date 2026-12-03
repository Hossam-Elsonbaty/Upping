import { isLocale, PRICE_FILTER_MAX, PRICE_FILTER_MIN, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getProducts } from "@/lib/api/products";
import { ShopClient } from "@/components/shop/ShopClient";
import { ProductCard } from "@/components/product/ProductCard";
import type { Metadata } from "next";
import { localeAlternates } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  const locale: Locale = isLocale(value) ? value : "ar";
  return { alternates: localeAlternates(locale, "shop") };
}

export default async function ShopPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const query = await searchParams;
  const category = typeof query.category === "string" ? query.category : undefined;
  const sort = typeof query.sort === "string" ? query.sort : undefined;
  const parsedPage = typeof query.page === "string" ? Number(query.page) : 1;
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const brands = typeof query.brand === "string" ? [query.brand] : Array.isArray(query.brand) ? query.brand : [];
  const search = typeof query.q === "string" ? query.q : undefined;
  const [{ items }, dictionary] = await Promise.all([getProducts({ category, brands, sort, query: search }), getDictionary(locale)]);
  const skinType = query.skinType;
  const min = Number(query.minPrice || PRICE_FILTER_MIN);
  const max = Number(query.maxPrice || PRICE_FILTER_MAX);
  const bySkinType = items.filter((product) => !skinType || product.skinTypes.some((type) => type === skinType));
  const filtered = bySkinType.filter((product) => product.price >= min && product.price <= max);
  const visible = filtered.slice(0, page * 6);
  return (
    <ShopClient locale={locale} dictionary={dictionary} searchParams={query} prices={bySkinType.map((product) => product.price)} total={filtered.length} hasMore={visible.length < filtered.length}>
      {visible.map((product, index) => <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} priority={index < 2} />)}
    </ShopClient>
  );
}
