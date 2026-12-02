"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FREE_SHIPPING_THRESHOLD, PRICE_FILTER_MAX, PRICE_FILTER_MIN, type Locale } from "@/lib/i18n/config";
import type { Product } from "@/types/product";
import { matchesProductSearch, normalizeSearchText } from "@/lib/api/products";
import { formatCurrency } from "@/lib/i18n/format";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { ShopDropdown } from "@/components/shop/ShopDropdown";
import { Price } from "@/components/ui/Price";
import { BUNDLES_KITS_CATEGORY, getCategoryLabel, SHOP_CATEGORIES } from "@/lib/products/categories";

const categories = SHOP_CATEGORIES;
const skinTypes = ["Dry", "Oily", "Combination", "Sensitive"] as const;
const brands = [
  "Upping Studio", "Velour", "Bloomlab", "Aura Atelier", "Rosewater Lab",
  "Mallow Beauty", "Lumière", "Soft Ritual", "Kindred Skin", "Petal & Co.", "Sunday Muse",
] as const;
const pageSize = 6;
type ShopSearchParams = Record<string, string | string[] | undefined>;

export function ShopClient({ locale, products, dictionary, searchParams }: { locale: Locale; products: Product[]; dictionary: Dictionary; searchParams: ShopSearchParams }) {
  const router = useRouter();
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string") params.set(key, value);
    else value?.forEach((entry) => params.append(key, entry));
  }
  const paramsString = params.toString();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const category = params.get("category") || "";
  const sort = params.get("sort") || "";
  const parsedPage = Number(params.get("page") || "1");
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [priceDraft, setPriceDraft] = useState<{ params: string; min: string; max: string } | null>(null);
  const [search, setSearch] = useState(params.get("q") || "");
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const minPrice = priceDraft?.params === paramsString ? priceDraft.min : params.get("minPrice") || String(PRICE_FILTER_MIN);
  const maxPrice = priceDraft?.params === paramsString ? priceDraft.max : params.get("maxPrice") || String(PRICE_FILTER_MAX);
  const setMinPrice = (value: string) => setPriceDraft({ params: paramsString, min: value, max: maxPrice });
  const setMaxPrice = (value: string) => setPriceDraft({ params: paramsString, min: minPrice, max: value });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(paramsString);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== "page") next.delete("page");
    const url = `/${locale}/shop${next.size ? `?${next}` : ""}`;
    if (key === "q") router.replace(url); else router.push(url);
  };

  const selectedBrands = params.getAll("brand");
  const toggleBrand = (value: string) => {
    const next = new URLSearchParams(paramsString);
    const selected = next.getAll("brand");
    next.delete("brand");
    const updated = selected.includes(value) ? selected.filter((brandName) => brandName !== value) : [...selected, value];
    updated.forEach((brandName) => next.append("brand", brandName));
    next.delete("page");
    router.push(`/${locale}/shop${next.size ? `?${next}` : ""}`);
  };

  const updateDropdown = (name: string, open: boolean) => {
    setActiveDropdown(open ? name : null);
  };

  const applyPriceRange = () => {
    const next = new URLSearchParams(paramsString);
    if (Number(minPrice) > PRICE_FILTER_MIN) next.set("minPrice", minPrice); else next.delete("minPrice");
    if (Number(maxPrice) < PRICE_FILTER_MAX) next.set("maxPrice", maxPrice); else next.delete("maxPrice");
    next.delete("page");
    router.push(`/${locale}/shop${next.size ? `?${next}` : ""}`);
  };

  const clearAll = () => {
    setPriceDraft(null);
    setSearch("");
    setShowAllBrands(false);
    setActiveDropdown(null);
    router.push(`/${locale}/shop`);
  };
  const clearPriceRange = () => {
    setPriceDraft(null);
    const next = new URLSearchParams(paramsString);
    next.delete("minPrice");
    next.delete("maxPrice");
    next.delete("page");
    router.push(`/${locale}/shop${next.size ? `?${next}` : ""}`);
  };
  const reset = () => {
    clearAll();
    dialogRef.current?.close();
  };
  const openFilters = () => dialogRef.current?.showModal();
  const loadMoreParams = new URLSearchParams(paramsString);
  loadMoreParams.set("page", String(page + 1));

  const skinType = params.get("skinType") || "";
  const min = Number(params.get("minPrice") || PRICE_FILTER_MIN);
  const max = Number(params.get("maxPrice") || PRICE_FILTER_MAX);
  const normalizedSearch = normalizeSearchText(search);
  const activeFilterCount = Number(Boolean(category)) + Number(Boolean(skinType)) + Number(selectedBrands.length > 0) + Number(min > PRICE_FILTER_MIN || max < PRICE_FILTER_MAX);
  const filtered = products.filter((product) =>
    (!category || (category === BUNDLES_KITS_CATEGORY
      ? product.collections?.includes(BUNDLES_KITS_CATEGORY)
      : product.category === category)) &&
    (!skinType || product.skinTypes.includes(skinType as Product["skinTypes"][number])) &&
    (!selectedBrands.length || selectedBrands.includes(product.brand)) &&
    product.price >= min && product.price <= max &&
    (!normalizedSearch || matchesProductSearch(product, normalizedSearch)),
  );
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "offers") return Number(Boolean(b.compareAtPrice)) - Number(Boolean(a.compareAtPrice));
    if (sort === "newest" || sort === "new") return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    return 0;
  });
  const visibleProducts = sorted.slice(0, page * pageSize);
  const previewCount = products.filter((product) =>
    (!category || (category === BUNDLES_KITS_CATEGORY
      ? product.collections?.includes(BUNDLES_KITS_CATEGORY)
      : product.category === category)) &&
    (!skinType || product.skinTypes.includes(skinType as Product["skinTypes"][number])) &&
    (!selectedBrands.length || selectedBrands.includes(product.brand)) &&
    product.price >= Number(minPrice) && product.price <= Number(maxPrice) &&
    (!normalizedSearch || matchesProductSearch(product, normalizedSearch)),
  ).length;

  const categoryLabel = (name: typeof categories[number]) => getCategoryLabel(name, locale);
  const skinLabel = (name: typeof skinTypes[number]) => locale === "ar"
    ? ({ Dry:"جافة", Oily:"دهنية", Combination:"مختلطة", Sensitive:"حساسة" } as const)[name]
    : name;
  const shownBrands = showAllBrands ? brands : brands.slice(0, 3);
  const sortOptions = [
    { value: "", label: locale === "ar" ? "مقترح" : "Featured" },
    { value: "price-low", label: locale === "ar" ? "السعر: الأقل" : "Price: low to high" },
    { value: "price-high", label: locale === "ar" ? "السعر: الأعلى" : "Price: high to low" },
    { value: "rating", label: locale === "ar" ? "الأعلى تقييماً" : "Top rated" },
    { value: "offers", label: locale === "ar" ? "العروض" : "Offers" },
    { value: "newest", label: locale === "ar" ? "الأحدث" : "Newest" },
  ];

  const filters = (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{locale === "ar" ? "الفئة" : "Category"}</legend>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!category} onClick={() => updateParam("category", "")}><Chip active={!category}>{locale === "ar" ? "الكل" : "All"}</Chip></button>
          {categories.map((name) => <button key={name} type="button" aria-pressed={category === name} onClick={() => updateParam("category", category === name ? "" : name)}><Chip active={category === name}>{categoryLabel(name)}</Chip></button>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{locale === "ar" ? "نوع البشرة" : "Skin type"}</legend>
        <div className="flex flex-wrap gap-2">
          {skinTypes.map((name) => <button key={name} type="button" aria-pressed={skinType === name} onClick={() => updateParam("skinType", skinType === name ? "" : name)}><Chip active={skinType === name}>{skinLabel(name)}</Chip></button>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{locale === "ar" ? "نطاق السعر" : "Price range"}</legend>
        <div className="mb-1 flex justify-between text-xs font-semibold text-primary"><Price value={Number(minPrice)} locale={locale} /><Price value={Number(maxPrice)} locale={locale} /></div>
        <div className="relative h-7">
          <div className="absolute inset-x-0 top-3 h-1 rounded-full bg-border" />
          <div className="absolute top-3 h-1 rounded-full bg-primary" style={{ left: `${(Number(minPrice) - PRICE_FILTER_MIN) / (PRICE_FILTER_MAX - PRICE_FILTER_MIN) * 100}%`, right: `${(PRICE_FILTER_MAX - Number(maxPrice)) / (PRICE_FILTER_MAX - PRICE_FILTER_MIN) * 100}%` }} />
          <input aria-label={locale === "ar" ? "أقل سعر" : "Minimum price"} className="pointer-events-none absolute inset-0 h-7 w-full cursor-pointer appearance-none bg-transparent accent-primary [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white" type="range" min={PRICE_FILTER_MIN} max={Math.max(PRICE_FILTER_MIN + 1, Number(maxPrice) - 1)} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
          <input aria-label={locale === "ar" ? "أعلى سعر" : "Maximum price"} className="pointer-events-none absolute inset-0 h-7 w-full cursor-pointer appearance-none bg-transparent accent-primary [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white" type="range" min={Math.min(PRICE_FILTER_MAX - 1, Number(minPrice) + 1)} max={PRICE_FILTER_MAX} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted"><Price value={PRICE_FILTER_MIN} locale={locale} /><Price value={PRICE_FILTER_MAX} locale={locale} /></div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{locale === "ar" ? "العلامة التجارية" : "Brand"}</legend>
        <div className="flex flex-wrap gap-2">
          {shownBrands.map((name) => <button key={name} type="button" aria-pressed={selectedBrands.includes(name)} onClick={() => toggleBrand(name)}><Chip active={selectedBrands.includes(name)}>{name}</Chip></button>)}
        </div>
        <button type="button" onClick={() => setShowAllBrands((expanded) => !expanded)} className="mt-2 inline-flex min-h-9 items-center rounded-full border border-border bg-white px-3 text-xs font-semibold text-plum">
          {showAllBrands ? (locale === "ar" ? "عرض أقل" : "Show less") : `+ ${brands.length - 3} ${locale === "ar" ? "المزيد" : "more"}`}
        </button>
      </fieldset>
    </div>
  );

  return (
    <div className="container-shell py-4">
      <h1 className="sr-only">{dictionary.shop.title}</h1>

      <label className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-white px-4">
        <Icon name="search" className="h-4 w-4 shrink-0 text-muted" />
        <span className="sr-only">{dictionary.nav.search}</span>
        <input aria-label={dictionary.nav.search} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted" placeholder={locale === "ar" ? "ابحثي عن المنتجات" : "Search shades, brands, products"} value={search} onChange={(event) => { setSearch(event.target.value); updateParam("q", event.target.value); }} />
        <button type="button" aria-label={locale === "ar" ? "فتح عوامل التصفية" : "Open filters"} onClick={openFilters} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blush-light text-primary"><Icon name="filter" className="h-4 w-4" /></button>
      </label>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={openFilters} className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-white">
          <Icon name="filter" className="h-3.5 w-3.5" />{dictionary.shop.filters}
          {activeFilterCount > 0 ? <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white/20 px-1 text-[9px]">{activeFilterCount}</span> : null}
        </button>
        <ShopDropdown label={locale === "ar" ? "الفئة" : "Category"} value={category ? categoryLabel(category as typeof categories[number]) : undefined} open={activeDropdown === "category"} onOpenChange={(open) => updateDropdown("category", open)} listbox panelLabel={locale === "ar" ? "اختر الفئة" : "Choose category"}>
          {[{ value: "", label: locale === "ar" ? "الكل" : "All" }, ...categories.map((name) => ({ value: name, label: categoryLabel(name) }))].map((option) => (
            <button key={option.value || "all"} type="button" role="option" aria-selected={category === option.value} tabIndex={-1} onClick={() => { updateParam("category", option.value); setActiveDropdown(null); }} className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm hover:bg-blush focus-visible:bg-blush">
              {option.label}{category === option.value ? <span aria-hidden="true">✓</span> : null}
            </button>
          ))}
        </ShopDropdown>
        <ShopDropdown label={locale === "ar" ? "نوع البشرة" : "Skin type"} value={skinType ? skinLabel(skinType as typeof skinTypes[number]) : undefined} open={activeDropdown === "skinType"} onOpenChange={(open) => updateDropdown("skinType", open)} listbox panelLabel={locale === "ar" ? "اختر نوع البشرة" : "Choose skin type"}>
          {[{ value: "", label: locale === "ar" ? "الكل" : "All" }, ...skinTypes.map((name) => ({ value: name, label: skinLabel(name) }))].map((option) => (
            <button key={option.value || "all"} type="button" role="option" aria-selected={skinType === option.value} tabIndex={-1} onClick={() => { updateParam("skinType", option.value); setActiveDropdown(null); }} className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm hover:bg-blush focus-visible:bg-blush">
              {option.label}{skinType === option.value ? <span aria-hidden="true">✓</span> : null}
            </button>
          ))}
        </ShopDropdown>
        <ShopDropdown label={locale === "ar" ? "السعر" : "Price"} value={min > PRICE_FILTER_MIN || max < PRICE_FILTER_MAX ? `${formatCurrency(min, locale)} – ${formatCurrency(max, locale)}` : undefined} open={activeDropdown === "price"} onOpenChange={(open) => updateDropdown("price", open)} panelLabel={locale === "ar" ? "تحديد نطاق السعر" : "Set price range"}>
          <div className="space-y-3">
            <div className="flex justify-between gap-2 text-sm font-semibold"><Price value={Number(minPrice)} locale={locale} /><Price value={Number(maxPrice)} locale={locale} /></div>
            <label className="block text-xs text-muted">{locale === "ar" ? "أقل سعر" : "Minimum price"}
              <input aria-label={locale === "ar" ? "أقل سعر" : "Minimum price"} className="mt-1 w-full accent-primary" type="range" min={PRICE_FILTER_MIN} max={Math.max(PRICE_FILTER_MIN + 1, Number(maxPrice) - 1)} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
            </label>
            <label className="block text-xs text-muted">{locale === "ar" ? "أعلى سعر" : "Maximum price"}
              <input aria-label={locale === "ar" ? "أعلى سعر" : "Maximum price"} className="mt-1 w-full accent-primary" type="range" min={Math.min(PRICE_FILTER_MAX - 1, Number(minPrice) + 1)} max={PRICE_FILTER_MAX} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
            </label>
            <Button data-dropdown-close className="w-full" onClick={() => { applyPriceRange(); setActiveDropdown(null); }}>{dictionary.shop.apply}</Button>
          </div>
        </ShopDropdown>
        <ShopDropdown label={locale === "ar" ? "العلامة التجارية" : "Brand"} value={selectedBrands.length ? `${selectedBrands.length}` : undefined} open={activeDropdown === "brand"} onOpenChange={(open) => updateDropdown("brand", open)} panelLabel={locale === "ar" ? "اختر العلامات التجارية" : "Choose brands"}>
          <div className="space-y-1">
            {brands.map((name) => <label key={name} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm hover:bg-blush">
              <input type="checkbox" checked={selectedBrands.includes(name)} onChange={() => toggleBrand(name)} className="h-4 w-4 accent-primary" />
              <span>{name}</span>
            </label>)}
          </div>
        </ShopDropdown>
      </div>

      {activeFilterCount > 0 ? <div className="mt-3 flex flex-wrap items-center gap-2">
        {category ? <button type="button" onClick={() => updateParam("category", "")}><Chip active>{categoryLabel(category as typeof categories[number])} ×</Chip></button> : null}
        {skinType ? <button type="button" onClick={() => updateParam("skinType", "")}><Chip active>{skinLabel(skinType as typeof skinTypes[number])} ×</Chip></button> : null}
        {selectedBrands.map((brandName) => <button key={brandName} type="button" onClick={() => toggleBrand(brandName)}><Chip active>{brandName} ×</Chip></button>)}
        {min > PRICE_FILTER_MIN || max < PRICE_FILTER_MAX ? <button type="button" onClick={clearPriceRange}><Chip active>{min > PRICE_FILTER_MIN ? (locale === "ar" ? "أكثر من" : "Over") : (locale === "ar" ? "أقل من" : "Under")} <Price value={min > PRICE_FILTER_MIN ? min : max} locale={locale} /> ×</Chip></button> : null}
        <button type="button" onClick={clearAll} className="ms-auto min-h-9 text-xs font-semibold text-primary underline">{dictionary.shop.clear}</button>
      </div> : null}

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">{sorted.length} {locale === "ar" ? "منتجاً" : "products"}</p>
          <ShopDropdown label={dictionary.shop.sort} value={sortOptions.find((option) => option.value === sort)?.label} open={activeDropdown === "sort"} onOpenChange={(open) => updateDropdown("sort", open)} listbox panelLabel={dictionary.shop.sort}>
            {sortOptions.map((option) => (
              <button key={option.value || "featured"} type="button" role="option" aria-selected={sort === option.value} tabIndex={-1} onClick={() => { updateParam("sort", option.value); setActiveDropdown(null); }} className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm hover:bg-blush focus-visible:bg-blush">
                {option.label}{sort === option.value ? <span aria-hidden="true">✓</span> : null}
              </button>
            ))}
          </ShopDropdown>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} locale={locale} priority={index < 2} />)}
        </div>
        {visibleProducts.length < sorted.length ? <div className="mt-6 text-center"><Link href={`/${locale}/shop?${loadMoreParams}`} className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-primary bg-transparent px-5 text-sm font-semibold text-primary transition hover:bg-blush-light md:w-auto">{dictionary.shop.loadMore}</Link></div> : null}
        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-blush-light px-3 py-3 text-center text-[9px] leading-4 text-plum sm:text-[10px]">
          <div className="flex items-center justify-center gap-1"><Icon name="truck" className="h-4 w-4 shrink-0 text-primary" /><span>{locale === "ar" ? <>شحن مجاني فوق <Price value={FREE_SHIPPING_THRESHOLD} locale={locale} /></> : <>Free shipping<br />over <Price value={FREE_SHIPPING_THRESHOLD} locale={locale} /></>}</span></div>
          <div className="flex items-center justify-center gap-1"><Icon name="leaf" className="h-4 w-4 shrink-0 text-primary" /><span>{locale === "ar" ? "تركيبات خالية من القسوة" : <>Cruelty-free<br />formulas</>}</span></div>
          <div className="flex items-center justify-center gap-1"><Icon name="refresh" className="h-4 w-4 shrink-0 text-primary" /><span>{locale === "ar" ? "إرجاع خلال 30 يوماً" : <>30-day<br />returns</>}</span></div>
        </div>
      </section>

      <dialog ref={dialogRef} aria-modal="true" aria-labelledby="filter-title" onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])') || []).filter((element) => element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }} className="fixed inset-x-0 top-auto bottom-0 m-0 h-[64vh] max-h-[560px] w-full max-w-none overflow-hidden rounded-t-3xl border-0 bg-cream p-0 backdrop:bg-plum/50">
        <div className="flex h-full flex-col">
          <div className="shrink-0 px-5 pt-3">
            <div className="mx-auto mb-4 h-1 w-11 rounded-full bg-border" />
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <div><h2 id="filter-title" className="text-xl font-bold">{dictionary.shop.filters}</h2><p className="mt-1 text-xs text-muted">{locale === "ar" ? `تصفية ${previewCount} منتجات` : `Refine ${previewCount} products`}</p></div>
              <div className="flex items-center gap-3"><button type="button" onClick={reset} className="min-h-10 px-2 text-sm font-semibold text-primary">{locale === "ar" ? "إعادة ضبط" : "Reset"}</button><button type="button" onClick={() => dialogRef.current?.close()} className="grid h-10 w-10 place-items-center rounded-full bg-blush" aria-label={dictionary.common.close}><Icon name="close" /></button></div>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3">{filters}</div>
          <div className="shrink-0 bg-cream px-5 pb-3 pt-3">
            <Button className="min-h-[52px] w-full" onClick={() => { applyPriceRange(); dialogRef.current?.close(); }}>{locale === "ar" ? `عرض ${previewCount} نتيجة` : `Show ${previewCount} results`}</Button>
            <button type="button" onClick={clearAll} className="mt-1 min-h-9 w-full text-sm font-semibold text-muted">{locale === "ar" ? "مسح كل عوامل التصفية" : "Clear all filters"}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
