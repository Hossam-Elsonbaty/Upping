import Image from "next/image";
import Link from "next/link";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { formatDate } from "@/lib/i18n/format";
import { products } from "@/mocks/products";
import { mockMode } from "@/lib/api/client";
import { StoreAccount } from "@/components/account/StoreAccount";
import { Icon } from "@/components/ui/Icon";
import type { Metadata } from "next";
import { localeAlternates } from "@/lib/i18n/metadata";
import { AuthGate } from "@/components/auth/AuthGate";
import { Price } from "@/components/ui/Price";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: value } = await params;
  const locale: Locale = isLocale(value) ? value : "ar";
  return { robots: { index: false, follow: false }, alternates: localeAlternates(locale, "account") };
}

export default async function AccountPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  const query = await searchParams;
  const section = typeof query.section === "string" ? query.section : "orders";
  const isArabic = locale === "ar";
  if (!mockMode) {
    const page = Number(query.page);
    return <StoreAccount locale={locale} dictionary={dictionary}
      section={["profile", "addresses"].includes(section) ? section : "orders"}
      orderNumber={typeof query.order === "string" ? query.order : undefined}
      page={Number.isSafeInteger(page) && page > 0 ? page : 1} />;
  }
  const savedProducts = products.slice(0, 3);
  const historyProducts = [products[0], products[3], products[1]];
  const trackingSteps = isArabic
    ? [["تم الطلب", "١٠ أبريل · ٢:١٤ م"], ["تم الشحن", "١١ أبريل · ٩:٠٢ ص"], ["خارج للتسليم", "اليوم · قبل ٦ مساءً"], ["تم التسليم", "متوقع الثلاثاء، ١٦ أبريل"]]
    : [["Ordered", "Apr 10 · 2:14 PM"], ["Shipped", "Apr 11 · 9:02 AM"], ["Out for delivery", "Today · before 6 PM"], ["Delivered", "Est. Tue, Apr 16"]];

  if (section === "addresses" || section === "payments" || section === "support") {
    const title = section === "addresses" ? dictionary.account.addresses : section === "payments" ? (isArabic ? "طرق الدفع" : "Payment methods") : dictionary.account.support;
    return <AuthGate locale={locale}><div className="account-page container-shell mx-auto max-w-md px-5 py-8"><h1 className="text-2xl font-bold">{title}</h1><p className="mt-3 text-xs leading-5 text-muted">{section === "support" ? "hello@upping.com" : isArabic ? "لا توجد تفاصيل محفوظة بعد." : "No saved details yet."}</p><Link className="mt-6 inline-flex min-h-10 items-center rounded-full bg-green-900 px-5 text-xs font-bold text-sand-100" href={`/${locale}/account`}>{isArabic ? "العودة إلى الحساب" : "Back to account"}</Link></div></AuthGate>;
  }

  return (
    <AuthGate locale={locale}><div className="account-page container-shell mx-auto max-w-lg px-2 py-5">
      <header className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-green-900">{isArabic ? "حسابك" : "Account"}</p>
          <h1 className="mt-1 max-w-[350px] text-[24px] font-bold leading-[1.08]">{isArabic ? "صباح الخير، أمارا" : "Good morning, Amara"}</h1>
          <p className="mt-2 text-[11px] text-muted">{isArabic ? "مسجلة الدخول · amara.lewis@email.com" : "Signed in · amara.lewis@email.com"}</p>
        </div>
        <div aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-green-900 text-base font-bold text-sand-100">AL</div>
      </header>

      <section className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-3.5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sand-100 text-green-900"><Icon name="star" className="h-4 w-4" /></div>
        <div className="min-w-0 flex-1"><h2 className="text-xs font-bold">{isArabic ? "عضوة بيوتي إنسايدر · Gold" : "Beauty Insider · Gold"}</h2><p className="mt-1 text-[10px] text-muted">{isArabic ? "١٬٢٤٠ نقطة · ٣٢٠ للترقية إلى Platinum" : "1,240 points · 320 to Platinum"}</p></div>
        <button type="button" className="shrink-0 text-[10px] font-bold text-green-900">{isArabic ? "تسجيل الخروج" : "Sign out"}</button>
      </section>

      <article className="rounded-3xl border border-sand-200 bg-white p-4 shadow-[0_12px_30px_color-mix(in_srgb,var(--green-900)_6%,transparent)]">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">{isArabic ? "الطلب الحالي" : "Current order"}</p><h2 className="mt-1 text-sm font-bold">#UP-48219 · {isArabic ? "٣ منتجات" : "3 items"}</h2></div>
          <span className="rounded-full bg-sand-100 px-2.5 py-1.5 text-[9px] font-bold text-green-900">{isArabic ? "خارج للتسليم" : "Out for delivery"}</span>
        </div>
        <div className="mt-4 flex items-center gap-2 border-b border-sand-200 pb-3">
          {savedProducts.map((product) => <div key={product.id} className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sand-100"><Image src={product.images[0]} alt={locale === "ar" ? product.name_ar : product.name_en} fill unoptimized sizes="44px" className="object-cover" /></div>)}
          <div className="min-w-0"><p className="text-xs font-bold">{isArabic ? "سيصل اليوم" : "Arriving today"}</p><p className="truncate text-[10px] text-muted">{isArabic ? "بين ٢–٦ مساءً · أمارا" : "Between 2–6 PM · Amara"}</p></div>
        </div>
        <ol className="relative ms-1 my-3 space-y-3 border-s border-green-900/25 ps-4">
          {trackingSteps.map(([title, time], index) => <li key={title} className="relative min-h-8 ps-1">
            <span aria-hidden="true" className={`absolute -start-[22px] top-1 h-3 w-3 rounded-full border-2 ${index < 2 ? "border-green-900 bg-green-900" : index === 2 ? "border-green-900 bg-white ring-2 ring-sand-100" : "border-sand-100 bg-sand-100"}`} />
            <span className={`block text-[11px] font-semibold ${index === 2 ? "text-green-900" : index === 3 ? "text-muted" : ""}`}>{title}</span>
            <span className="mt-0.5 block text-[9px] text-muted">{index === 3 ? time : `${formatDate(index === 0 ? "2026-04-10" : index === 1 ? "2026-04-11" : "2026-04-16", locale)} · ${time.split("·").pop()?.trim()}`}</span>
          </li>)}
        </ol>
        <div className="flex items-center justify-between rounded-xl bg-sand-100 p-3">
          <div><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">{isArabic ? "رقم التتبع" : "Tracking number"}</p><p className="mt-1 text-xs font-bold">UP4821903XYD · Royal Mail</p></div>
          <button type="button" aria-label={isArabic ? "نسخ رقم التتبع" : "Copy tracking number"} className="grid h-8 w-8 place-items-center rounded-lg bg-white text-green-900">▢</button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href={`/${locale}/account?section=support`} className="inline-flex min-h-10 items-center justify-center rounded-full bg-green-900 px-3 text-[11px] font-bold text-sand-100">{isArabic ? "تتبعي الشحنة" : "Track package"}</Link>
          <Link href={`/${locale}/account?section=orders`} className="inline-flex min-h-10 items-center justify-center rounded-full border border-border-input px-3 text-[11px] font-bold">{isArabic ? "عرض الفاتورة" : "View invoice"}</Link>
        </div>
      </article>

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-base font-bold">{isArabic ? "سجل الطلبات" : "Order history"}</h2><Link href={`/${locale}/account?section=orders`} className="text-[10px] font-semibold text-green-900">{isArabic ? "عرض الكل" : "View all"}</Link></div>
        <ul className="space-y-2">
          {historyProducts.map((product, index) => <li key={product.id} className="flex items-center gap-2.5 rounded-2xl border border-sand-200 bg-white p-2.5">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand-100"><Image src={product.images[0]} alt="" fill unoptimized sizes="48px" className="object-cover" /></div>
            <div className="min-w-0 flex-1"><h3 className="truncate text-xs font-bold">{locale === "ar" ? product.name_ar : product.name_en}</h3><p className="mt-1 text-[9px] text-muted">{formatDate(["2026-03-28", "2026-03-12", "2026-02-26"][index], locale)} · {index === 0 ? "3" : "1"} {isArabic ? "منتجات" : "items"}</p></div>
            <div className="text-end"><p className="text-xs font-bold"><Price value={product.price * (index === 0 ? 2 : 1)} locale={locale} /></p><span className="mt-1 inline-block rounded-full bg-success-bg px-2 py-1 text-[8px] font-semibold text-success">{isArabic ? "تم التسليم" : "Delivered"}</span></div>
          </li>)}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-base font-bold">{isArabic ? "الحساب" : "Account"}</h2>
        <nav className="divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white px-3" aria-label={dictionary.account.title}>
          <Link href={`/${locale}/wishlist`} className="flex min-h-12 items-center gap-3 py-2 text-xs"><span className="grid h-8 w-8 place-items-center rounded-lg bg-sand-100 text-green-900"><Icon name="heart" className="h-4 w-4" /></span><span className="flex-1">{dictionary.account.wishlist}</span><span className="text-[9px] text-muted">12 saved</span><Icon name="chevron" className="h-3 w-3 text-muted" /></Link>
          <Link href={`/${locale}/account?section=payments`} className="flex min-h-12 items-center gap-3 py-2 text-xs"><span className="grid h-8 w-8 place-items-center rounded-lg bg-sand-100 text-green-900">▣</span><span className="flex-1">{isArabic ? "طرق الدفع" : "Payment methods"}</span><span className="text-[9px] text-muted">Visa ·· 4417</span><Icon name="chevron" className="h-3 w-3 text-muted" /></Link>
          <Link href={`/${locale}/account?section=addresses`} className="flex min-h-12 items-center gap-3 py-2 text-xs"><span className="grid h-8 w-8 place-items-center rounded-lg bg-sand-100 text-green-900"><Icon name="truck" className="h-4 w-4" /></span><span className="flex-1">{dictionary.account.addresses}</span><span className="text-[9px] text-muted">2 saved</span><Icon name="chevron" className="h-3 w-3 text-muted" /></Link>
          <Link href={`/${locale}/account?section=support`} className="flex min-h-12 items-center gap-3 py-2 text-xs"><span className="grid h-8 w-8 place-items-center rounded-lg bg-sand-100 text-green-900">?</span><span className="flex-1">{dictionary.account.support}</span><span className="text-[9px] text-muted">{isArabic ? "تواصلي معنا" : "Chat with us"}</span><Icon name="chevron" className="h-3 w-3 text-muted" /></Link>
        </nav>
      </section>

      <p className="py-5 text-center text-[9px] text-muted">{isArabic ? "أوبينغ بيوتي · عضوة منذ ٢٠٢١ · الطلبات والإرجاع" : "Upping Beauty · Member since 2021 · Orders & returns"}</p>
    </div></AuthGate>
  );
}
