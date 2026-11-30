"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function Navbar({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const count = useSelector((state: RootState) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishlistCount = useSelector((state: RootState) => state.wishlist.length);
  const otherLocale = locale === "ar" ? "en" : "ar";

  const switchLanguage = () => {
    const rest = pathname.replace(/^\/(ar|en)/, `/${otherLocale}`);
    const query = searchParams.toString();
    router.push(query ? `${rest}?${query}` : rest);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-cream/95 backdrop-blur">
      <div className="container-shell flex h-16 items-center gap-3 lg:h-20">
        <button type="button" className="grid h-11 w-11 place-items-center lg:hidden" aria-label={dictionary.common.menu}><Icon name="menu" className="h-5 w-5" /></button>
        <Link href={`/${locale}`} className="text-xl font-bold tracking-[0.16em] text-primary">UPPING</Link>
        <nav className="hidden flex-1 items-center justify-center gap-7 text-sm font-semibold lg:flex" aria-label="Primary">
          <Link href={`/${locale}/shop`}>{dictionary.nav.shop}</Link>
          <Link href={`/${locale}/shop?sort=rating`}>{dictionary.nav.best}</Link>
          <Link href={`/${locale}/shop?sort=offers`}>{dictionary.nav.offers}</Link>
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <label className="hidden h-11 min-w-48 items-center gap-2 rounded-full border border-border bg-white px-4 lg:flex">
            <Icon name="search" className="h-4 w-4 text-muted" />
            <span className="sr-only">{dictionary.nav.search}</span>
            <input className="w-full bg-transparent text-sm outline-none" placeholder={dictionary.nav.search} />
          </label>
          <button type="button" onClick={switchLanguage} className="grid h-11 w-11 place-items-center rounded-full" aria-label={dictionary.common.language}><span className="text-xs font-bold">{otherLocale.toUpperCase()}</span></button>
          <Link href={`/${locale}/account`} className="hidden h-11 w-11 place-items-center lg:grid" aria-label={dictionary.nav.account}><Icon name="user" className="h-5 w-5" /></Link>
          <Link href={`/${locale}/wishlist`} className="relative hidden h-11 w-11 place-items-center lg:grid" aria-label={dictionary.nav.wishlist}>
            <Icon name="heart" className="h-5 w-5" />
            {wishlistCount > 0 ? <span className="absolute end-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] text-white">{wishlistCount}</span> : null}
          </Link>
          <Link href={`/${locale}/cart`} className="relative grid h-11 w-11 place-items-center" aria-label={`${dictionary.nav.bag}, ${count}`}>
            <Icon name="bag" className="h-5 w-5" />
            {count > 0 ? <span className="absolute end-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] text-white" aria-live="polite">{count}</span> : null}
          </Link>
        </div>
      </div>
    </header>
  );
}
