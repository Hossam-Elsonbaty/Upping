import { isStagingEnvironment, stagingRobots } from "@/lib/app-env";
import { TestEnvironmentRibbon } from "@/components/layout/TestEnvironmentRibbon";
import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { display, inter } from "../fonts";
import "../globals.css";
import { StoreProvider } from "@/store/Provider";
import { isLocale, locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Navbar } from "@/components/layout/Navbar";
import { StorefrontMotion } from "@/components/layout/StorefrontMotion";
import { Footer } from "@/components/layout/Footer";
import { localeAlternates } from "@/lib/i18n/metadata";
import { getLocaleDocumentAttributes } from "@/lib/i18n/documentAttributes";
import { ToastProvider } from "@/components/ui/ToastViewport";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { getAnnouncements, getCategories, getConfig, getServerSession } from "@/lib/api/products";
import { mockMode } from "@/lib/api/client";

export const viewport = { themeColor: "#0F2B21" };

const arabic = Cairo({
  variable: "--font-cairo",
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  return {
    ...(isStagingEnvironment() ? { robots: stagingRobots() } : {}),
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: "Upping", template: "%s | Upping" },
    description: locale === "ar" ? "متجر جمال بجماليات مختارة كل يوم." : "A beauty store for every day.",
    alternates: localeAlternates(locale, ""),
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const [dictionary, config, announcements, user, categories] = await Promise.all([
    getDictionary(locale), getConfig(), mockMode ? [] : getAnnouncements(), mockMode ? null : getServerSession(),
    mockMode ? undefined : getCategories(),
  ]);
  const documentAttributes = getLocaleDocumentAttributes(locale);

  return (
    <html {...documentAttributes} data-scroll-behavior="smooth" className={`${inter.variable} ${arabic.variable} ${locale === "en" ? display.variable : ""} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <StoreProvider initialUser={user}>
          <div lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={locale === "ar" ? "font-arabic" : "font-latin"}>
            <ToastProvider locale={locale} dictionary={dictionary}>
              {isStagingEnvironment() && <TestEnvironmentRibbon />}
              <a href="#main-content" className="fixed start-4 top-3 z-[100] -translate-y-20 rounded-full bg-green-900 px-4 py-3 text-sand-100 focus:translate-y-0">Skip to content</a>
              <AnnouncementBar items={announcements} locale={locale} />
              <Navbar locale={locale} dictionary={dictionary}>
                <main id="main-content" tabIndex={-1} className="min-h-[70vh] pb-20 md:pb-0">{children}</main>
                <Footer locale={locale} dictionary={dictionary} categories={categories} />
              </Navbar>
              <WhatsAppButton locale={locale} dictionary={dictionary} number={config.whatsAppNumber} />
              <StorefrontMotion />
            </ToastProvider>
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
