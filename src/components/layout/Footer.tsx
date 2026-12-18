import Link from "next/link";
import type { StoreSchema } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function Footer({ locale, dictionary, categories }: { locale: Locale; dictionary: Dictionary; categories?: StoreSchema<"StoreTaxonomy">[] }) {
  const isArabic = locale === "ar";
  const shopLinks = categories?.map((row) => [row.name[locale], row.slug]) ?? (isArabic
    ? [["العناية بالبشرة", "Skincare"], ["المكياج", "Face"], ["الشعر", "Eyes"], ["العطور", "Lips"]]
    : [["Skincare", "Skincare"], ["Makeup", "Face"], ["Hair", "Eyes"], ["Fragrance", "Lips"]]);
  const helpLinks = isArabic
    ? [["الشحن", "shipping"], ["الإرجاع", "returns"], ["تواصل معنا", "contact"], ["الأسئلة الشائعة", "faq"]]
    : [["Shipping", "shipping"], ["Returns", "returns"], ["Contact", "contact"], ["FAQ", "faq"]];
  const collectionLinks = [
    [dictionary.nav.offers, "offers"],
    [dictionary.nav.best, "best-sellers"],
  ];

  return (
    <footer className="mt-8 border-t border-border bg-blush-light">
      <div className="container-shell py-6">
        <div className="mb-5">
          <Link href={`/${locale}`} className="text-xl font-bold tracking-[0.12em] text-primary">Upping</Link>
          <p className="mt-1 max-w-xs text-xs leading-5 text-muted">{isArabic ? "جمال نظيف وخالٍ من القسوة لبشرة حقيقية." : "Clean, cruelty-free beauty made for real skin. Formulated in Copenhagen, shipped worldwide."}</p>
          <div className="mt-3 flex gap-2 text-xs text-primary" aria-label={isArabic ? "روابط التواصل الاجتماعي" : "Social links"}>
            <a href="https://instagram.com/upping.beauty" aria-label="Instagram" className="grid h-8 w-8 place-items-center rounded-full bg-white">◎</a>
            <a href="mailto:hello@upping.com" aria-label={isArabic ? "البريد الإلكتروني" : "Email"} className="grid h-8 w-8 place-items-center rounded-full bg-white">＠</a>
            <a href={`/${locale}/shop`} aria-label={dictionary.nav.shop} className="grid h-8 w-8 place-items-center rounded-full bg-white">➤</a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 border-b border-border pb-5">
          <section>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{dictionary.footer.shop}</h2>
            <ul className="space-y-1">
              {shopLinks.map(([label, category]) => <li key={category}><Link className="text-xs text-muted" href={`/${locale}/shop?category=${encodeURIComponent(category)}`}>{label}</Link></li>)}
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{dictionary.nav.collections}</h2>
            <ul className="space-y-1">
              {collectionLinks.map(([label, route]) => <li key={route}><Link className="text-xs text-muted" href={`/${locale}/${route}`}>{label}</Link></li>)}
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{dictionary.footer.help}</h2>
            <ul className="space-y-1">
              {categories ? <>
                <li><Link className="text-xs text-muted" href={`/${locale}/track-order`}>{isArabic ? "تتبع الطلب" : "Track order"}</Link></li>
                <li><a className="text-xs text-muted" href="mailto:hello@upping.com">{isArabic ? "تواصل معنا" : "Contact"}</a></li>
              </> : helpLinks.map(([label, section]) => <li key={section}><Link className="text-xs text-muted" href={`/${locale}/account?section=support`}>{label}</Link></li>)}
            </ul>
          </section>
        </div>

        <section className="border-b border-border py-4">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{isArabic ? "دفع آمن" : "Secure payment"}</h2>
          <ul className="flex flex-wrap gap-1.5 text-xs font-semibold text-muted">
            {(categories ? [dictionary.checkout.cod] : ["VISA", "MC", "AMEX", "PAYPAL"]).map((method) => <li key={method} className="rounded border border-border bg-white px-2 py-1">{method}</li>)}
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} Upping Beauty</p>
          <nav className="flex gap-3" aria-label={isArabic ? "روابط قانونية" : "Legal links"}>
            <Link href={`/${locale}/account?section=support`}>{isArabic ? "الخصوصية" : "Privacy"}</Link>
            <Link href={`/${locale}/account?section=support`}>{isArabic ? "الشروط" : "Terms"}</Link>
            <Link href={`/${locale}/account?section=support`}>{isArabic ? "ملفات تعريف الارتباط" : "Cookies"}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
