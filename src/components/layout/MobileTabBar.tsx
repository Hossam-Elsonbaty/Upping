"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { Icon } from "@/components/ui/Icon";

export function MobileTabBar({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const pathname = usePathname();
  if (pathname === `/${locale}/checkout`) return null;

  const tabs = [
    { href: `/${locale}`, label: dictionary.nav.home, icon: "home" as const, active: pathname === `/${locale}` },
    { href: `/${locale}/shop`, label: dictionary.nav.shop, icon: "bag" as const, active: pathname.startsWith(`/${locale}/shop`) },
    { href: `/${locale}/shop`, label: dictionary.nav.search, icon: "search" as const, active: false },
    { href: `/${locale}/offers`, label: dictionary.nav.offers, icon: "tag" as const, active: pathname === `/${locale}/offers` || pathname === `/${locale}/best-sellers` },
    { href: `/${locale}/cart`, label: dictionary.nav.bag, icon: "bag" as const, active: pathname === `/${locale}/cart` },
    { href: `/${locale}/account`, label: dictionary.nav.account, icon: "user" as const, active: pathname === `/${locale}/account` },
  ];

  return (
    <nav aria-label={locale === "ar" ? "التنقل الرئيسي" : "Main navigation"} className="mobile-tab-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-border bg-cream/95 shadow-[0_-4px_16px_rgba(50,34,42,0.08)] backdrop-blur md:hidden">
      {tabs.map((tab) => <Link key={tab.label} href={tab.href} aria-current={tab.active ? "page" : undefined} className={`flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[10px] ${tab.active ? "font-bold text-primary" : "text-muted"}`}>
        <Icon name={tab.icon} className="h-5 w-5" />
        <span className="max-w-full truncate">{tab.label}</span>
      </Link>)}
    </nav>
  );
}
