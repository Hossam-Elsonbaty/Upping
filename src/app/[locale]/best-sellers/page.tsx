import type { Metadata } from "next";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/metadata";
import { CollectionPage, getCollectionCopy } from "@/components/shop/CollectionPage";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  const locale: Locale = isLocale(value) ? value : "ar";
  const dictionary = await getDictionary(locale);
  const { title, description } = getCollectionCopy("best-sellers", dictionary);
  return { title, description, alternates: localeAlternates(locale, "best-sellers") };
}

export default async function BestSellersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ locale: value }, query] = await Promise.all([params, searchParams]);
  const locale: Locale = isLocale(value) ? value : "ar";
  const pageValue = typeof query.page === "string" ? Number(query.page) : 1;
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const sort = typeof query.sort === "string" ? query.sort : undefined;
  const dictionary = await getDictionary(locale);
  return <CollectionPage locale={locale} collection="best-sellers" page={page} sort={sort} dictionary={dictionary} />;
}
