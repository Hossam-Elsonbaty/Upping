"use client";

import { Logo } from "@/components/ui/Logo";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { suggest } from "@/lib/api/discovery";
import { mockMode } from "@/lib/api/client";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import type { Dictionary } from "@/lib/i18n/getDictionary";

type SearchChoice = { id: string; kind: "brand" | "category" | "product"; value: string; href: string };

export function Navbar({ locale, dictionary, children }: { locale: Locale; dictionary: Dictionary; children?: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const count = useSelector((state: RootState) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishlistCount = useSelector((state: RootState) => state.wishlist.length);
  const user = useSelector((state: RootState) => state.auth.user);
  const menuRef = useRef<HTMLDialogElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mobileSearchTrigger = useRef<HTMLButtonElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const otherLocale = locale === "ar" ? "en" : "ar";
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeChoice, setActiveChoice] = useState(-1);

  useEffect(() => {
    if (mobileSearchOpen) mobileInputRef.current?.focus();
  }, [mobileSearchOpen]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(searchText.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [searchText]);

  useEffect(() => {
    if (!searchPanelOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setSearchPanelOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [searchPanelOpen]);

  const settledQuery = searchText.trim() === debouncedQuery ? debouncedQuery : "";
  const [suggestions, setSuggestions] = useState<{ query: string; results: Awaited<ReturnType<typeof suggest>> }>();
  useEffect(() => {
    if (!settledQuery) return;
    const controller = new AbortController();
    suggest(settledQuery, controller.signal).then((results) => {
      if (!controller.signal.aborted) setSuggestions({ query: settledQuery, results });
    }).catch(() => {
      if (!controller.signal.aborted) setSuggestions({ query: settledQuery, results: { brands: [], products: [], categories: [] } });
    });
    return () => controller.abort();
  }, [settledQuery]);
  const results = suggestions && suggestions.query === settledQuery ? suggestions.results : { brands: [], products: [], categories: [] };
  const choices: SearchChoice[] = [
    ...results.brands.map((brand) => ({
      id: `brand-${encodeURIComponent(brand.slug)}`,
      kind: "brand" as const,
      value: brand.name[locale],
      href: `/${locale}/shop?${mockMode ? "q" : "brand"}=${encodeURIComponent(brand.slug)}`,
    })),
    ...results.categories.map((category) => ({
      id: `category-${encodeURIComponent(category.slug)}`,
      kind: "category" as const,
      value: category.name[locale],
      href: `/${locale}/shop?category=${encodeURIComponent(category.slug)}`,
    })),
    ...results.products.map((product) => ({
      id: `product-${product.id}`,
      kind: "product" as const,
      value: locale === "ar" ? product.name_ar : product.name_en,
      href: `/${locale}/product/${product.slug}`,
    })),
  ];

  const switchLanguage = () => {
    const rest = pathname.replace(/^\/(ar|en)/, `/${otherLocale}`);
    const query = window.location.search;
    const locationHash = window.location.hash;
    router.push(`${rest}${query}${locationHash}`);
  };

  const openMobileSearch = (trigger: HTMLButtonElement) => {
    mobileSearchTrigger.current = trigger;
    setMobileSearchOpen(true);
    setSearchPanelOpen(true);
    mobileInputRef.current?.focus();
  };

  const closeSearch = () => {
    setSearchPanelOpen(false);
    setMobileSearchOpen(false);
    setActiveChoice(-1);
    if (mobileSearchOpen) requestAnimationFrame(() => mobileSearchTrigger.current?.focus());
  };

  const navigateToSearch = (query = searchText) => {
    const value = query.trim();
    if (!value) return;
    closeSearch();
    router.push(`/${locale}/shop?q=${encodeURIComponent(value)}`);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!choices.length) return;
      setActiveChoice((index) => event.key === "ArrowDown"
        ? (index + 1) % choices.length
        : (index <= 0 ? choices.length - 1 : index - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const choice = searchPanelOpen ? choices[activeChoice] : undefined;
      if (choice) {
        closeSearch();
        router.push(choice.href);
      } else {
        navigateToSearch();
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      if (mobileSearchOpen) closeSearch();
      else {
        setSearchPanelOpen(false);
        setActiveChoice(-1);
      }
    }
  };

  const renderSuggestions = (mobile: boolean) => {
    if (!searchPanelOpen || searchText.trim() !== debouncedQuery) return null;
    const id = mobile ? "mobile-search-suggestions" : "desktop-search-suggestions";
    return (
      <div className="absolute inset-x-0 top-full z-[70] mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-sand-200 bg-white p-3 shadow-xl">
        {choices.length ? <div id={id} role="listbox" aria-label={dictionary.search.suggestions}>
          {results.brands.length ? (
            <div role="group" aria-label={dictionary.search.brands} className="mb-2">
              <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-muted">{dictionary.search.brands}</p>
              {results.brands.map((brand, index) => {
                const choice = choices[index];
                return <button id={`${id}-${choice.id}`} key={brand.slug} type="button" role="option" aria-selected={activeChoice === index} onClick={() => { closeSearch(); router.push(choice.href); }} className={`block min-h-11 w-full rounded-xl px-3 py-2 text-start text-sm hover:bg-green-50 focus-visible:bg-green-50 ${activeChoice === index ? "bg-sand-100" : ""}`}>{brand.name[locale]}</button>;
              })}
            </div>
          ) : null}
          {results.categories.length > 0 && <div role="group" aria-label={dictionary.home.categories} className="mb-2">
            <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-muted">{dictionary.home.categories}</p>
            {results.categories.map((category, index) => {
              const choiceIndex = results.brands.length + index;
              const choice = choices[choiceIndex];
              return <button id={`${id}-${choice.id}`} key={category.slug} type="button" role="option"
                aria-selected={activeChoice === choiceIndex} onClick={() => { closeSearch(); router.push(choice.href); }}
                className={`block min-h-11 w-full rounded-xl px-3 py-2 text-start text-sm hover:bg-green-50 focus-visible:bg-green-50 ${activeChoice === choiceIndex ? "bg-sand-100" : ""}`}>{category.name[locale]}</button>;
            })}
          </div>}
          {results.products.length ? (
            <div role="group" aria-label={dictionary.search.products}>
              <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-muted">{dictionary.search.products}</p>
              {results.products.map((product, index) => {
                const choiceIndex = results.brands.length + results.categories.length + index;
                const name = locale === "ar" ? product.name_ar : product.name_en;
                return <Link id={`${id}-product-${product.id}`} key={product.id} href={`/${locale}/product/${product.slug}`} role="option" aria-selected={activeChoice === choiceIndex} onClick={closeSearch} className={`flex min-h-14 items-center gap-3 rounded-xl p-2 hover:bg-green-50 focus-visible:bg-green-50 ${activeChoice === choiceIndex ? "bg-sand-100" : ""}`}>
                  <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-sand-100">{product.images[0] && <Image src={product.images[0]} alt="" fill sizes="44px" unoptimized={product.images[0].startsWith("/api/")} className="object-cover" />}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{name}</span>{product.brand && <span className="block truncate text-xs text-muted">{locale === "ar" ? product.brandAr : product.brand}</span>}</span>
                  <span className="shrink-0 text-xs font-semibold"><Price value={product.price} locale={locale} /></span>
                </Link>;
              })}
            </div>
          ) : null}
        </div> : <p role="status" className="px-2 py-3 text-sm text-muted">{debouncedQuery ? dictionary.search.noResults : dictionary.search.empty}</p>}
        {debouncedQuery ? <button type="button" onClick={() => navigateToSearch()} className="mt-2 min-h-11 w-full border-t border-sand-200 pt-2 text-sm font-semibold text-green-900">{dictionary.search.seeAll} “{searchText.trim()}”</button> : null}
      </div>
    );
  };

  const rootPath = `/${locale}`;
  const homePage = pathname === rootPath || pathname === `${rootPath}/`;
  const shopActive = pathname === `${rootPath}/shop`;
  const bestActive = pathname === `${rootPath}/best-sellers`;
  const offersActive = pathname === `${rootPath}/offers`;
  const collectionsActive = bestActive || offersActive;
  const accountHref = user ? `${rootPath}/account` : `${rootPath}/sign-in`;
  const accountLabel = user ? dictionary.nav.account : dictionary.auth.signIn;
  const collectionLinks = [
    { href: `${rootPath}/offers`, label: dictionary.nav.offers, active: offersActive },
    { href: `${rootPath}/best-sellers`, label: dictionary.nav.best, active: bestActive },
    { href: `${rootPath}/shop?category=bundles-kits`, label: dictionary.nav.bundlesKits, active: false },
    { href: `${rootPath}/shop?sort=newest`, label: dictionary.nav.newArrivals, active: false },
  ];

  return (<>
    <header ref={headerRef} data-mobile-search-open={mobileSearchOpen} data-search-open={searchPanelOpen || mobileSearchOpen ? "true" : "false"} className="sticky top-0 z-50 border-b border-sand-200/70 bg-sand-100 backdrop-blur">
      <div className="container-shell flex h-16 items-center gap-3 lg:h-20">
        <button type="button" onClick={() => menuRef.current?.showModal()} className="grid h-11 w-11 place-items-center max-[374px]:h-10 max-[374px]:w-10 lg:hidden" aria-label={dictionary.common.menu}><Icon name="menu" className="h-5 w-5" /></button>
        <Link href={rootPath} className="shrink-0"><Logo /></Link>
        <nav className="hidden flex-1 items-center justify-center gap-7 text-sm font-semibold lg:flex" aria-label="Primary">
          <Link prefetch={homePage ? false : undefined} href={`${rootPath}/shop`} aria-current={shopActive ? "page" : undefined} className={shopActive ? "text-green-900 underline decoration-2 underline-offset-8" : "hover:text-green-900"}>{dictionary.nav.shop}</Link>
          <div className="relative">
            <button type="button" aria-expanded={collectionsOpen} aria-haspopup="true" aria-current={collectionsActive ? "page" : undefined} onClick={() => setCollectionsOpen((open) => !open)} className={`inline-flex min-h-11 items-center gap-1 ${collectionsActive ? "text-green-900 underline decoration-2 underline-offset-8" : "hover:text-green-900"}`}>
              {dictionary.nav.collections}<Icon name="chevron" className={`h-3 w-3 transition-transform ${collectionsOpen ? "-rotate-90" : "rotate-90"}`} />
            </button>
            {collectionsOpen ? <nav aria-label={dictionary.nav.collections} className="absolute start-0 top-full z-[60] mt-2 min-w-56 rounded-2xl border border-sand-200 bg-white p-2 shadow-xl">
              {collectionLinks.map((item) => <Link key={item.href} href={item.href} onClick={() => setCollectionsOpen(false)} aria-current={item.active ? "page" : undefined} className={`block min-h-11 rounded-xl px-3 py-2 text-start hover:bg-green-50 ${item.active ? "font-bold text-green-900" : ""}`}>{item.label}</Link>)}
            </nav> : null}
          </div>
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <button type="button" className="grid h-11 w-11 place-items-center max-[374px]:h-10 max-[374px]:w-10 lg:hidden" aria-label={dictionary.search.open} aria-expanded={mobileSearchOpen} onClick={(event) => openMobileSearch(event.currentTarget)}>
            <Icon name="search" className="h-5 w-5" />
          </button>
          
          <div className="relative hidden lg:block">
            <label className="flex h-11 w-52 items-center gap-2 rounded-full border border-border-input bg-white px-4 xl:w-60">
              <Icon name="search" className="h-4 w-4 shrink-0 text-muted" />
              <span className="sr-only">{dictionary.nav.search}</span>
              <input ref={desktopInputRef} role="combobox" aria-label={dictionary.nav.search} aria-autocomplete="list" aria-expanded={searchPanelOpen} aria-controls={searchPanelOpen && choices.length ? "desktop-search-suggestions" : undefined} aria-activedescendant={searchPanelOpen && choices[activeChoice] ? `desktop-search-suggestions-${choices[activeChoice]?.id}` : undefined} className="min-w-0 w-full bg-transparent text-sm outline-none" placeholder={dictionary.nav.search} value={searchText} onFocus={() => setSearchPanelOpen(true)} onChange={(event) => { setSearchPanelOpen(true); setActiveChoice(-1); setSearchText(event.target.value); }} onKeyDown={handleSearchKeyDown} />
            </label>
            {renderSuggestions(false)}
          </div>
          <button type="button" onClick={switchLanguage} className="grid h-11 min-w-11 place-items-center rounded-full border border-border-input px-2 text-sm font-bold text-green-900" aria-label={`${dictionary.common.language}: ${otherLocale === "ar" ? "AR" : "EN (English)"}`}><span lang={otherLocale}>{otherLocale === "ar" ? "AR" : "EN"}</span></button>
          
          <Link prefetch={homePage ? false : undefined} href={accountHref} className="hidden h-11 w-11 place-items-center md:grid" aria-label={accountLabel}><Icon name="user" className="h-5 w-5" /></Link>
          <Link prefetch={homePage ? false : undefined} href={`/${locale}/wishlist`} className="relative hidden h-11 w-11 place-items-center lg:grid" aria-label={dictionary.nav.wishlist}>
            <Icon name="heart" className="h-5 w-5" />
            {wishlistCount > 0 ? <span className="absolute end-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-green-900 px-1 text-xs text-sand-100">{wishlistCount}</span> : null}
          </Link>
          <Link prefetch={homePage ? false : undefined} href={`/${locale}/cart`} className="relative hidden h-11 w-11 place-items-center md:grid" aria-label={`${dictionary.nav.bag}, ${count}`}>
            <Icon key={`cart-icon-${count}`} name="bag" className={`h-5 w-5 ${count > 0 ? "cart-icon-bump" : ""}`} />
            {count > 0 ? <span style={{ fontSize: '10px', justifyContent: 'center', alignItems: 'center' }} key={`cart-count-${count}`} className="cart-count-pop absolute end-0 top-0 grid h-5 min-w-5  rounded-full bg-green-900 px-1 text-sand-100" aria-live="polite">{count}</span> : null}
          </Link>
        </div>
        {mobileSearchOpen ? (
          <div className="absolute inset-x-0 top-full z-[70] bg-sand-50 p-3 shadow-lg lg:hidden">
            <div className="relative flex items-center gap-2 rounded-full border border-border-input bg-white px-4">
              <Icon name="search" className="h-4 w-4 shrink-0 text-muted" />
              <input ref={mobileInputRef} role="combobox" aria-label={dictionary.nav.search} aria-autocomplete="list" aria-expanded={searchPanelOpen} aria-controls={searchPanelOpen && choices.length ? "mobile-search-suggestions" : undefined} aria-activedescendant={searchPanelOpen && choices[activeChoice] ? `mobile-search-suggestions-${choices[activeChoice]?.id}` : undefined} className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none" placeholder={dictionary.nav.search} value={searchText} onFocus={() => setSearchPanelOpen(true)} onChange={(event) => { setSearchPanelOpen(true); setActiveChoice(-1); setSearchText(event.target.value); }} onKeyDown={handleSearchKeyDown} />
              <button type="button" onClick={closeSearch} aria-label={dictionary.common.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand-100 text-green-900"><Icon name="close" className="h-4 w-4" /></button>
              {renderSuggestions(true)}
            </div>
          </div>
        ) : null}
        <dialog ref={menuRef} aria-modal="true" aria-label={dictionary.common.menu} onClose={() => setMobileSubmenu(false)} className="fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-none overflow-y-auto rounded-none border-0 bg-white p-0 backdrop:bg-green-900/30">
          <div className="sticky top-0 z-10 mb-3 flex items-center justify-between border-b border-sand-200 bg-white px-5 py-3">
            <button type="button" onClick={() => menuRef.current?.close()} className="grid h-11 w-11 place-items-center" aria-label={dictionary.common.close}><Icon name="close" /></button>
            <span className="absolute left-1/2 -translate-x-1/2 text-lg font-bold"><Logo /></span>
            <span aria-hidden="true" className="h-11 w-11" />
          </div>
          {mobileSubmenu ? <>
            <button type="button" onClick={() => setMobileSubmenu(false)} className="flex min-h-11 w-full items-center gap-3 bg-sand-50 px-5 text-start text-sm font-semibold">
              <Icon name="chevron" className={`h-4 w-4 ${locale === "ar" ? "" : "rotate-180"}`} />{dictionary.nav.collections}
            </button>
            <nav className="grid gap-1 px-5 py-2" aria-label={dictionary.nav.collections}>
              {collectionLinks.map((item) => <Link key={item.href} onClick={() => menuRef.current?.close()} href={item.href} aria-current={item.active ? "page" : undefined} className={`flex min-h-12 items-center rounded-xl px-1 text-start ${item.active ? "font-bold text-green-900" : ""}`}>{item.label}</Link>)}
            </nav>
          </> : <nav className="grid gap-1 px-5 pb-5" aria-label="Mobile navigation">
            <Link onClick={() => menuRef.current?.close()} href={rootPath} aria-current={homePage ? "page" : undefined} className="flex min-h-12 items-center rounded-xl px-1 font-semibold">{dictionary.nav.home}</Link>
            <Link onClick={() => menuRef.current?.close()} href={`${rootPath}/shop`} aria-current={shopActive ? "page" : undefined} className="flex min-h-12 items-center rounded-xl px-1 font-semibold">{dictionary.nav.shop}</Link>
            <button type="button" onClick={() => setMobileSubmenu(true)} aria-expanded={mobileSubmenu} className="flex min-h-12 items-center justify-between rounded-xl px-1 text-start font-semibold">
              {dictionary.nav.collections}<Icon name="chevron" className={`h-4 w-4 ${locale === "ar" ? "rotate-180" : ""}`} />
            </button>
            <Link onClick={() => menuRef.current?.close()} href={`${rootPath}/shop`} className="flex min-h-12 items-center rounded-xl px-1 font-semibold">{dictionary.nav.allProducts}</Link>
            <Link onClick={() => menuRef.current?.close()} href={accountHref} className="flex min-h-12 items-center rounded-xl px-1 font-semibold">{accountLabel}</Link>
            <Link onClick={() => menuRef.current?.close()} href={user ? `/${locale}/wishlist` : `/${locale}/sign-in`} className="flex min-h-12 items-center rounded-xl px-1 font-semibold">{dictionary.nav.wishlist}</Link>
          </nav>}
        </dialog>
      </div>
    </header>
    {children}
    <MobileTabBar
      locale={locale}
      dictionary={dictionary}
      accountHref={accountHref}
      cartCount={count}
    />
  </>);
}
