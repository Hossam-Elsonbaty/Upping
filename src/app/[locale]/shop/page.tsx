import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getFilters, getProducts, getConfig } from "@/lib/api/products";
import { mockMode } from "@/lib/api/client";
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
  const [dictionary, config, filters] = await Promise.all([
    getDictionary(locale), getConfig(), mockMode ? undefined : getFilters(),
  ]);
  const skinType = typeof query.skinType === "string" ? query.skinType : undefined;
  const readPrice = (value: string | string[] | undefined) => {
    const amount = typeof value === "string" && value.trim() ? Number(value) : NaN;
    return Number.isFinite(amount) && amount >= 0 ? amount : undefined;
  };
  const minPrice = readPrice(query.minPrice);
  const maxPrice = readPrice(query.maxPrice);
  const request = { category, brands, sort, query: search, skinType };
  const first = await getProducts({ ...request, minPrice, maxPrice, page: 1, limit: 6 });
  const rest = await Promise.all(Array.from({ length: Math.min(page, first.pages) - 1 }, (_, index) =>
    getProducts({ ...request, minPrice, maxPrice, page: index + 2, limit: 6 })));
  const visible = [first, ...rest].flatMap((result) => result.items);
  const prices = mockMode ? (await getProducts(request)).items.map((product) => product.price) : [];
  return (
    <ShopClient locale={locale} dictionary={dictionary} searchParams={query} prices={prices} filters={filters} threshold={config.freeShippingThreshold} total={first.total} hasMore={visible.length < first.total}>
      {visible.map((product, index) => <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} priority={index < 2} />)}
    </ShopClient>
  );
}
