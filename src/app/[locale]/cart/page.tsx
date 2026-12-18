import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { mockMode } from "@/lib/api/client";
import { getConfig } from "@/lib/api/products";
import { StoreCart } from "@/components/cart/StoreCart";
import { CartView } from "@/components/cart/CartView";
import type { Metadata } from "next";
import { localeAlternates } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  const locale: Locale = isLocale(value) ? value : "ar";
  return { robots: { index: false, follow: false }, alternates: localeAlternates(locale, "cart") };
}

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  return mockMode ? <CartView locale={locale} dictionary={dictionary} /> : <StoreCart locale={locale} dictionary={dictionary} config={await getConfig()} />;
}
