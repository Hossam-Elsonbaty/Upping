import type { Metadata } from "next";
import { Suspense } from "react";
import { StoreProvider } from "@/store/Provider";
import { isLocale, locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LocaleAttributes } from "@/components/layout/LocaleAttributes";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    title: { default: "Upping", template: "%s | Upping" },
    description: locale === "ar" ? "متجر جمال بجماليات مختارة كل يوم." : "A beauty store for every day.",
    alternates: { canonical: `${base}/${locale}`, languages: { ar: `${base}/ar`, en: `${base}/en` } },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);

  return (
    <StoreProvider>
      <LocaleAttributes locale={locale} />
      <a href="#main-content" className="fixed start-4 top-3 z-[100] -translate-y-20 rounded-full bg-primary px-4 py-3 text-white focus:translate-y-0">Skip to content</a>
      <Suspense fallback={null}>
        <Navbar locale={locale} dictionary={dictionary} />
      </Suspense>
      <main id="main-content" className="min-h-[70vh]">{children}</main>
      <Footer locale={locale} dictionary={dictionary} />
    </StoreProvider>
  );
}
