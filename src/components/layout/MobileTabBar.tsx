"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { Icon } from "@/components/ui/Icon";

type MobileTabBarProps = {
  locale: Locale;
  dictionary: Dictionary;
  accountHref: string;
  cartCount: number;
};

export function MobileTabBar({ locale, dictionary, accountHref, cartCount }: MobileTabBarProps) {
  const pathname = usePathname();
  const home = pathname === `/${locale}`;
  if (pathname === `/${locale}/checkout`) return null;

  const tabs = [
    { href: `/${locale}`, label: dictionary.nav.home, icon: "home" as const, active: pathname === `/${locale}` },
    { href: `/${locale}/shop`, label: dictionary.nav.shop, icon: "store" as const, active: pathname.startsWith(`/${locale}/shop`) },
    { href: `/${locale}/offers`, label: dictionary.nav.offers, icon: "tag" as const, active: pathname === `/${locale}/offers` || pathname === `/${locale}/best-sellers` },
    { href: `/${locale}/cart`, label: dictionary.nav.bag, icon: "bag" as const, active: pathname === `/${locale}/cart` },
    { href: accountHref, label: dictionary.nav.account, icon: "user" as const, active: pathname === accountHref },
  ];

  return (
    <nav aria-label={locale === "ar" ? "التنقل الرئيسي" : "Main navigation"} className="mobile-tab-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-sand-200 bg-sand-100 shadow-[0_-4px_16px_color-mix(in_srgb,var(--green-900)_8%,transparent)] backdrop-blur md:hidden">
      {tabs.map((tab) => {
        const className = `flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[10px] text-green-900 ${tab.active ? "font-bold" : ""}`;
        const isCart = tab.icon === "bag";
        return <Link prefetch={home ? false : undefined} key={tab.label} href={tab.href} aria-current={tab.active ? "page" : undefined} aria-label={isCart ? `${tab.label}, ${cartCount}` : undefined} className={className}>
          <span className="order-last max-w-full truncate">{tab.label}</span>{" "}
          <span className="relative">
            <Icon key={isCart ? `cart-icon-${cartCount}` : tab.icon} name={tab.icon} className={`h-5 w-5 ${isCart && cartCount > 0 ? "cart-icon-bump" : ""}`} />
            {isCart && cartCount > 0 ? <span style={{ fontSize: '10px', justifyContent: 'center', alignItems: 'center' }} key={`cart-count-${cartCount}`} aria-hidden="true" className="cart-count-pop absolute -end-2 -top-1 grid h-4 w-4  rounded-full bg-green-900 px-0.5  text-sand-100">{cartCount}</span> : null}
          </span>
        </Link>;
      })}
    </nav>
  );
}
