import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function Footer({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  return (
    <footer className="mt-16 border-t border-border bg-blush-light">
      <div className="container-shell grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div><div className="text-xl font-bold tracking-[0.16em] text-primary">UPPING</div><p className="mt-3 text-sm text-muted">{dictionary.footer.tagline}</p></div>
        <div><h2 className="mb-3 text-sm font-bold">{dictionary.footer.shop}</h2><Link className="block py-2 text-sm" href={`/${locale}/shop`}>{dictionary.nav.shop}</Link></div>
        <div><h2 className="mb-3 text-sm font-bold">{dictionary.footer.help}</h2><Link className="block py-2 text-sm" href={`/${locale}/account`}>{dictionary.account.support}</Link></div>
        <div><h2 className="mb-3 text-sm font-bold">{dictionary.footer.contact}</h2><p className="text-sm text-muted">hello@upping.com</p></div>
      </div>
      <div className="border-t border-border"><p className="container-shell py-5 text-xs text-muted">© {new Date().getFullYear()} Upping. {dictionary.footer.rights}</p></div>
    </footer>
  );
}
