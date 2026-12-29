import { Logo } from "@/components/ui/Logo";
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
    <footer className="mt-8 dark-surface border-t border-green-700 bg-green-900 text-sand-100">
      <div className="container-shell py-6">
        <div className="mb-5">
          <Link href={`/${locale}`} className="inline-block"><Logo variant="beige" /></Link>
          <p className="mt-3 max-w-xs text-xs leading-5 text-sand-100">{isArabic ? "جمال نظيف وخالٍ من القسوة لبشرة حقيقية." : "Clean, cruelty-free beauty made for real skin. Formulated in Copenhagen, shipped worldwide."}</p>
          <div className="mt-3 flex gap-2 text-xs text-gold-300" aria-label={isArabic ? "روابط التواصل الاجتماعي" : "Social links"}>
            <a href="https://instagram.com/upping.beauty" aria-label="Instagram" className="grid h-8 w-8 place-items-center rounded-full bg-green-800">◎</a>
            <a href="mailto:hello@upping.com" aria-label={isArabic ? "البريد الإلكتروني" : "Email"} className="grid h-8 w-8 place-items-center rounded-full bg-green-800">＠</a>
            <a href={`/${locale}/shop`} aria-label={dictionary.nav.shop} className="grid h-8 w-8 place-items-center rounded-full bg-green-800">➤</a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 border-b border-green-700 pb-5">
          <section>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{dictionary.footer.shop}</h2>
            <ul className="space-y-1">
              {shopLinks.map(([label, category]) => <li key={category}><Link className="text-xs text-sand-100" href={`/${locale}/shop?category=${encodeURIComponent(category)}`}>{label}</Link></li>)}
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{dictionary.nav.collections}</h2>
            <ul className="space-y-1">
              {collectionLinks.map(([label, route]) => <li key={route}><Link className="text-xs text-sand-100" href={`/${locale}/${route}`}>{label}</Link></li>)}
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{dictionary.footer.help}</h2>
            <ul className="space-y-1">
              {categories ? <>
                <li><Link className="text-xs text-sand-100" href={`/${locale}/track-order`}>{isArabic ? "تتبع الطلب" : "Track order"}</Link></li>
                <li><a className="text-xs text-sand-100" href="mailto:hello@upping.com">{isArabic ? "تواصل معنا" : "Contact"}</a></li>
              </> : helpLinks.map(([label, section]) => <li key={section}><Link className="text-xs text-sand-100" href={`/${locale}/account?section=support`}>{label}</Link></li>)}
            </ul>
          </section>
        </div>

        <section className="border-b border-green-700 py-4">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em]">{isArabic ? "دفع آمن" : "Secure payment"}</h2>
          <ul className="flex flex-wrap gap-1.5 text-xs font-semibold text-sand-100">
            {(categories ? [dictionary.checkout.cod] : ["VISA", "MC", "AMEX", "PAYPAL"]).map((method) => <li key={method} className="rounded border border-green-700 bg-green-800 px-2 py-1">{method}</li>)}
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-sand-100">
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
