"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { searchCatalog } from "@/lib/api/products";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import type { Dictionary } from "@/lib/i18n/getDictionary";

type SearchChoice = { id: string; kind: "brand" | "product"; value: string; href: string };

export function Navbar({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const pathname = usePathname();
  const router = useRouter();
  const count = useSelector((state: RootState) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishlistCount = useSelector((state: RootState) => state.wishlist.length);
  const user = useSelector((state: RootState) => state.auth.user);
  const menuRef = useRef<HTMLDialogElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mobileSearchButtonRef = useRef<HTMLButtonElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const otherLocale = locale === "ar" ? "en" : "ar";
  const [hash, setHash] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeChoice, setActiveChoice] = useState(-1);

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, [pathname]);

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
  const results = useMemo(() => searchCatalog(settledQuery), [settledQuery]);
  const choices: SearchChoice[] = [
    ...results.brands.map((brand) => ({
      id: `brand-${brand.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      kind: "brand" as const,
      value: brand,
      href: `/${locale}/shop?q=${encodeURIComponent(brand)}`,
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

  const closeSearch = () => {
    setSearchPanelOpen(false);
    setMobileSearchOpen(false);
    setActiveChoice(-1);
    if (mobileSearchOpen) requestAnimationFrame(() => mobileSearchButtonRef.current?.focus());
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
      <div className="absolute inset-x-0 top-full z-[70] mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-border bg-white p-3 shadow-xl">
        {choices.length ? <div id={id} role="listbox" aria-label={dictionary.search.suggestions}>
          {results.brands.length ? (
            <div role="group" aria-label={dictionary.search.brands} className="mb-2">
              <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-muted">{dictionary.search.brands}</p>
              {results.brands.map((brand, index) => {
                const choice = choices[index];
                return <button id={`${id}-${choice.id}`} key={brand} type="button" role="option" aria-selected={activeChoice === index} onClick={() => navigateToSearch(brand)} className={`block min-h-11 w-full rounded-xl px-3 py-2 text-start text-sm hover:bg-blush-light focus-visible:bg-blush-light ${activeChoice === index ? "bg-blush-light" : ""}`}>{brand}</button>;
              })}
            </div>
          ) : null}
          {results.products.length ? (
            <div role="group" aria-label={dictionary.search.products}>
              <p className="px-2 py-1 text-xs font-bold uppercase tracking-wide text-muted">{dictionary.search.products}</p>
              {results.products.map((product, index) => {
                const choiceIndex = results.brands.length + index;
                const name = locale === "ar" ? product.name_ar : product.name_en;
                return <Link id={`${id}-product-${product.id}`} key={product.id} href={`/${locale}/product/${product.slug}`} role="option" aria-selected={activeChoice === choiceIndex} onClick={closeSearch} className={`flex min-h-14 items-center gap-3 rounded-xl p-2 hover:bg-blush-light focus-visible:bg-blush-light ${activeChoice === choiceIndex ? "bg-blush-light" : ""}`}>
                  <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-blush"><Image src={product.images[0]} alt="" fill sizes="44px" className="object-cover" /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{name}</span><span className="block truncate text-xs text-muted">{product.brand}</span></span>
                  <span className="shrink-0 text-xs font-semibold"><Price value={product.price} locale={locale} /></span>
                </Link>;
              })}
            </div>
          ) : null}
        </div> : <p role="status" className="px-2 py-3 text-sm text-muted">{debouncedQuery ? dictionary.search.noResults : dictionary.search.empty}</p>}
        {debouncedQuery ? <button type="button" onClick={() => navigateToSearch()} className="mt-2 min-h-11 w-full border-t border-border pt-2 text-sm font-semibold text-primary">{dictionary.search.seeAll} “{searchText.trim()}”</button> : null}
      </div>
    );
  };

  const rootPath = `/${locale}`;
  const homePage = pathname === rootPath || pathname === `${rootPath}/`;
  const shopActive = pathname === `${rootPath}/shop`;
  const bestActive = homePage && hash === "#best-sellers";
  const offersActive = homePage && hash === "#offers";
  const accountHref = user ? `${rootPath}/account` : `${rootPath}/sign-in`;
  const accountLabel = user ? dictionary.nav.account : dictionary.auth.signIn;
  const navItems = [
    { href: `${rootPath}/shop`, label: dictionary.nav.shop, active: shopActive },
    { href: `${rootPath}#best-sellers`, label: dictionary.nav.best, active: bestActive },
    { href: `${rootPath}#offers`, label: dictionary.nav.offers, active: offersActive },
  ];

  return (
    <header ref={headerRef} className="sticky top-0 z-50 border-b border-border/70 bg-cream/95 backdrop-blur">
      <div className="container-shell flex h-16 items-center gap-3 lg:h-20">
        <button type="button" onClick={() => menuRef.current?.showModal()} className="grid h-11 w-11 place-items-center lg:hidden" aria-label={dictionary.common.menu}><Icon name="menu" className="h-5 w-5" /></button>
        <Link href={rootPath} className="shrink-0 text-xl font-bold tracking-[0.16em] text-primary">UPPING</Link>
        <nav className="hidden flex-1 items-center justify-center gap-7 text-sm font-semibold lg:flex" aria-label="Primary">
          {navItems.map((item) => <Link key={item.label} href={item.href} aria-current={item.active ? item.href.includes("#") ? "location" : "page" : undefined} className={item.active ? "text-primary underline decoration-2 underline-offset-8" : "hover:text-primary"}>{item.label}</Link>)}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <button ref={mobileSearchButtonRef} type="button" className="grid h-11 w-11 place-items-center lg:hidden" aria-label={dictionary.search.open} aria-expanded={mobileSearchOpen} onClick={() => { setMobileSearchOpen(true); setSearchPanelOpen(true); }}>
            <Icon name="search" className="h-5 w-5" />
          </button>
          <div className="relative hidden lg:block">
            <label className="flex h-11 w-52 items-center gap-2 rounded-full border border-border bg-white px-4 xl:w-60">
              <Icon name="search" className="h-4 w-4 shrink-0 text-muted" />
              <span className="sr-only">{dictionary.nav.search}</span>
              <input ref={desktopInputRef} role="combobox" aria-label={dictionary.nav.search} aria-autocomplete="list" aria-expanded={searchPanelOpen} aria-controls={searchPanelOpen && choices.length ? "desktop-search-suggestions" : undefined} aria-activedescendant={searchPanelOpen && choices[activeChoice] ? `desktop-search-suggestions-${choices[activeChoice]?.id}` : undefined} className="min-w-0 w-full bg-transparent text-sm outline-none" placeholder={dictionary.nav.search} value={searchText} onFocus={() => setSearchPanelOpen(true)} onChange={(event) => { setSearchPanelOpen(true); setActiveChoice(-1); setSearchText(event.target.value); }} onKeyDown={handleSearchKeyDown} />
            </label>
            {renderSuggestions(false)}
          </div>
          <button type="button" onClick={switchLanguage} className="grid h-11 w-11 place-items-center rounded-full" aria-label={`${dictionary.common.language}: ${otherLocale.toUpperCase()}`}><Icon name="globe" className="h-4 w-4" /></button>
          <Link href={accountHref} className="grid h-11 w-11 place-items-center" aria-label={accountLabel}><Icon name="user" className="h-5 w-5" /></Link>
          <Link href={`/${locale}/wishlist`} className="relative hidden h-11 w-11 place-items-center lg:grid" aria-label={dictionary.nav.wishlist}>
            <Icon name="heart" className="h-5 w-5" />
            {wishlistCount > 0 ? <span className="absolute end-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-white">{wishlistCount}</span> : null}
          </Link>
          <Link href={`/${locale}/cart`} className="relative grid h-11 w-11 place-items-center" aria-label={`${dictionary.nav.bag}, ${count}`}>
            <Icon key={`cart-icon-${count}`} name="bag" className={`h-5 w-5 ${count > 0 ? "cart-icon-bump" : ""}`} />
            {count > 0 ? <span key={`cart-count-${count}`} className="cart-count-pop absolute end-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-white" aria-live="polite">{count}</span> : null}
          </Link>
        </div>
        {mobileSearchOpen ? (
          <div className="absolute inset-x-0 top-full z-[70] bg-cream p-3 shadow-lg lg:hidden">
            <div className="relative flex items-center gap-2 rounded-full border border-border bg-white px-4">
              <Icon name="search" className="h-4 w-4 shrink-0 text-muted" />
              <input ref={mobileInputRef} role="combobox" aria-label={dictionary.nav.search} aria-autocomplete="list" aria-expanded={searchPanelOpen} aria-controls={searchPanelOpen && choices.length ? "mobile-search-suggestions" : undefined} aria-activedescendant={searchPanelOpen && choices[activeChoice] ? `mobile-search-suggestions-${choices[activeChoice]?.id}` : undefined} className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none" placeholder={dictionary.nav.search} value={searchText} onFocus={() => setSearchPanelOpen(true)} onChange={(event) => { setSearchPanelOpen(true); setActiveChoice(-1); setSearchText(event.target.value); }} onKeyDown={handleSearchKeyDown} />
              <button type="button" onClick={closeSearch} aria-label={dictionary.common.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush-light text-primary"><Icon name="close" className="h-4 w-4" /></button>
              {renderSuggestions(true)}
            </div>
          </div>
        ) : null}
        <dialog ref={menuRef} aria-modal="true" className="fixed inset-x-0 bottom-0 m-0 mt-auto w-full max-w-none rounded-t-3xl border-0 bg-cream p-6 backdrop:bg-plum/30">
          <div className="mb-5 flex items-center justify-between"><span className="text-lg font-bold">UPPING</span><button type="button" onClick={() => menuRef.current?.close()} className="grid h-11 w-11 place-items-center" aria-label={dictionary.common.close}><Icon name="close" /></button></div>
          <nav className="grid gap-2" aria-label="Mobile navigation">
            {navItems.map((item) => <Link key={item.label} onClick={() => menuRef.current?.close()} href={item.href} aria-current={item.active ? item.href.includes("#") ? "location" : "page" : undefined} className={`min-h-11 rounded-2xl px-4 py-3 font-semibold ${item.active ? "bg-blush text-primary" : ""}`}>{item.label}</Link>)}
            <Link onClick={() => menuRef.current?.close()} href={accountHref} className="min-h-11 rounded-2xl px-4 py-3 font-semibold">{accountLabel}</Link>
            <Link onClick={() => menuRef.current?.close()} href={user ? `/${locale}/wishlist` : `/${locale}/sign-in`} className="min-h-11 rounded-2xl px-4 py-3 font-semibold">{dictionary.nav.wishlist}</Link>
          </nav>
        </dialog>
      </div>
    </header>
  );
}
