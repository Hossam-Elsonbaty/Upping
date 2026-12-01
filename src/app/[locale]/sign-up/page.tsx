import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { AuthCard } from "@/components/auth/AuthCard";
import type { Metadata } from "next";
import { localeAlternates } from "@/lib/i18n/metadata";

export default async function SignUpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params; const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  return <AuthCard locale={locale} dictionary={dictionary} mode="sign-up" />;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  const locale: Locale = isLocale(value) ? value : "ar";
  return { robots: { index: false, follow: false }, alternates: localeAlternates(locale, "sign-up") };
}
