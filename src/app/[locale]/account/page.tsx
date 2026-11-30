import Link from "next/link";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { formatDate } from "@/lib/i18n/format";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params; const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  return (
    <div className="container-shell py-8">
      <h1 className="mb-6 text-3xl font-bold">{dictionary.account.title}</h1>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label={dictionary.account.title}>
          {[dictionary.account.orders,dictionary.account.wishlist,dictionary.account.addresses,dictionary.account.support].map((item, index) => <Link key={item} href={index === 1 ? `/${locale}/wishlist` : `/${locale}/account`} className={`min-h-11 whitespace-nowrap rounded-full px-4 py-3 text-sm ${index === 0 ? "bg-primary text-white" : "bg-white"}`}>{item}</Link>)}
        </nav>
        <div>
          <article className="rounded-3xl border border-border bg-white p-5">
            <div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs text-muted">{locale === "ar" ? "رقم الطلب" : "Order"} #UP-1042</p><h2 className="mt-1 text-xl font-bold">{locale === "ar" ? "قيد التجهيز" : "Processing"}</h2></div><span className="h-fit rounded-full bg-blush px-3 py-2 text-xs font-bold text-primary">{dictionary.account.tracking}</span></div>
            <div className="mt-6 flex items-center gap-2"><div className="h-2 flex-1 rounded-full bg-primary" /><div className="h-2 flex-1 rounded-full bg-primary" /><div className="h-2 flex-1 rounded-full bg-border" /><div className="h-2 flex-1 rounded-full bg-border" /></div>
            <p className="mt-4 text-sm text-muted">{locale === "ar" ? "تاريخ الطلب:" : "Order date:"} {formatDate("2026-11-28", locale)}</p>
          </article>
          <article className="mt-4 flex items-center justify-between rounded-3xl border border-border bg-blush-light p-5"><div><h2 className="font-bold">{dictionary.account.wishlist}</h2><p className="mt-1 text-sm text-muted">Velvet Lip Tint</p></div><Link href={`/${locale}/wishlist`} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-white" aria-label={dictionary.account.wishlist}>→</Link></article>
        </div>
      </div>
    </div>
  );
}
