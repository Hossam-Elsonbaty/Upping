"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PRICE_FILTER_MAX, PRICE_FILTER_MIN, type Locale } from "@/lib/i18n/config";
import type { StoreSchema } from "@/lib/api/client";
import { formatCurrency } from "@/lib/i18n/format";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { ShopDropdown } from "@/components/shop/ShopDropdown";
import { Price } from "@/components/ui/Price";
import { getCategoryLabel, SHOP_CATEGORIES } from "@/lib/products/categories";

const mockCategories = SHOP_CATEGORIES;
const mockSkinTypes = ["Dry", "Oily", "Combination", "Sensitive"] as const;
const mockBrands = [
  "Upping Studio", "Velour", "Bloomlab", "Aura Atelier", "Rosewater Lab",
  "Mallow Beauty", "Lumière", "Soft Ritual", "Kindred Skin", "Petal & Co.", "Sunday Muse",
] as const;
type ShopSearchParams = Record<string, string | string[] | undefined>;

export function ShopClient({ locale, dictionary, searchParams, prices, filters, threshold, total, hasMore, children }: {
  locale: Locale;
  dictionary: Dictionary;
  searchParams: ShopSearchParams;
  prices: number[];
  filters?: StoreSchema<"FilterResponse">;
  threshold: number;
  total: number;
  hasMore: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const categories = filters?.categories.map((item) => item.slug) ?? mockCategories;
  const brands = filters?.brands.map((item) => item.slug) ?? mockBrands;
  const skinTypes = filters?.skinTypes ?? mockSkinTypes;
  const priceFloor = filters ? Math.floor(filters.minPrice) : PRICE_FILTER_MIN;
  const priceCeiling = filters ? Math.max(priceFloor + 1, Math.ceil(filters.maxPrice)) : PRICE_FILTER_MAX;
  const brandLabel = (name: string) => filters?.brands.find((brand) => brand.slug === name)?.name[locale] ?? name;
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
  const minPrice = priceDraft?.params === paramsString ? priceDraft.min : params.get("minPrice") || String(priceFloor);
  const maxPrice = priceDraft?.params === paramsString ? priceDraft.max : params.get("maxPrice") || String(priceCeiling);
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
    if (Number(minPrice) > priceFloor) next.set("minPrice", minPrice); else next.delete("minPrice");
    if (Number(maxPrice) < priceCeiling) next.set("maxPrice", maxPrice); else next.delete("maxPrice");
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
  const previousParams = new URLSearchParams(paramsString);
  previousParams.set('page', String(Math.max(1, page - 1)));
  const loadMoreParams = new URLSearchParams(paramsString);
  loadMoreParams.set("page", String(page + 1));

  const skinType = params.get("skinType") || "";
  const min = Number(params.get("minPrice") || priceFloor);
  const max = Number(params.get("maxPrice") || priceCeiling);
  const activeFilterCount = Number(Boolean(category)) + Number(Boolean(skinType)) + Number(selectedBrands.length > 0) + Number(min > priceFloor || max < priceCeiling);
  const previewCount = filters ? total : prices.filter((price) => price >= Number(minPrice) && price <= Number(maxPrice)).length;

  const categoryLabel = (name: string) => filters?.categories.find((row) => row.slug === name)?.name[locale] ?? getCategoryLabel(name, locale);
  const skinLabel = (name: string) => {
    const labels: Record<string, string> = { dry: "جافة", oily: "دهنية", combination: "مختلطة", sensitive: "حساسة", normal: "عادية" };
    return locale === "ar" ? labels[name.toLowerCase()] ?? name : name[0]?.toUpperCase() + name.slice(1);
  };
  const shownBrands = showAllBrands ? brands : brands.slice(0, 3);
  const sortOptions = [
    { value: "", label: locale === "ar" ? "مقترح" : "Featured" },
    { value: "price-low", label: locale === "ar" ? "السعر: الأقل" : "Price: low to high" },
    { value: "price-high", label: locale === "ar" ? "السعر: الأعلى" : "Price: high to low" },
    { value: "rating", label: locale === "ar" ? "الأعلى تقييماً" : "Top rated" },
    { value: "offers", label: locale === "ar" ? "العروض" : "Offers" },
    { value: "newest", label: locale === "ar" ? "الأحدث" : "Newest" },
  ];

  const filterControls = (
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
        <div className="mb-1 flex justify-between text-xs font-semibold text-green-900"><Price value={Number(minPrice)} locale={locale} /><Price value={Number(maxPrice)} locale={locale} /></div>
        <div className="relative h-7">
          <div className="absolute inset-x-0 top-3 h-1 rounded-full bg-sand-200" />
          <div className="absolute top-3 h-1 rounded-full bg-green-900" style={{ left: `${(Number(minPrice) - priceFloor) / (priceCeiling - priceFloor) * 100}%`, right: `${(priceCeiling - Number(maxPrice)) / (priceCeiling - priceFloor) * 100}%` }} />
          <input aria-label={locale === "ar" ? "أقل سعر" : "Minimum price"} className="pointer-events-none absolute inset-0 h-7 w-full cursor-pointer appearance-none bg-transparent accent-green-900 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-green-900 [&::-webkit-slider-thumb]:bg-white [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-green-900 [&::-moz-range-thumb]:bg-white" type="range" min={priceFloor} max={Math.max(priceFloor + 1, Number(maxPrice) - 1)} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
          <input aria-label={locale === "ar" ? "أعلى سعر" : "Maximum price"} className="pointer-events-none absolute inset-0 h-7 w-full cursor-pointer appearance-none bg-transparent accent-green-900 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-green-900 [&::-webkit-slider-thumb]:bg-white [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-green-900 [&::-moz-range-thumb]:bg-white" type="range" min={Math.min(priceCeiling - 1, Number(minPrice) + 1)} max={priceCeiling} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted"><Price value={priceFloor} locale={locale} /><Price value={priceCeiling} locale={locale} /></div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{locale === "ar" ? "العلامة التجارية" : "Brand"}</legend>
        <div className="flex flex-wrap gap-2">
          {shownBrands.map((name) => <button key={name} type="button" aria-pressed={selectedBrands.includes(name)} onClick={() => toggleBrand(name)}><Chip active={selectedBrands.includes(name)}>{brandLabel(name)}</Chip></button>)}
        </div>
        {brands.length > 3 && <button type="button" onClick={() => setShowAllBrands((expanded) => !expanded)} className="mt-2 inline-flex min-h-9 items-center rounded-full border border-border-input bg-white px-3 text-xs font-semibold text-green-900">
          {showAllBrands ? (locale === "ar" ? "عرض أقل" : "Show less") : `+ ${brands.length - 3} ${locale === "ar" ? "المزيد" : "more"}`}
        </button>}
      </fieldset>
    </div>
  );

  return (
    <div className="product-section-shell py-4">
      <h1 className="sr-only">{dictionary.shop.title}</h1>

      <label className="flex min-h-11 items-center gap-2 rounded-full border border-border-input bg-white px-4">
        <Icon name="search" className="h-4 w-4 shrink-0 text-muted" />
        <span className="sr-only">{dictionary.nav.search}</span>
        <input aria-label={dictionary.nav.search} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted" placeholder={locale === "ar" ? "ابحثي عن المنتجات" : "Search shades, brands, products"} value={search} onChange={(event) => { setSearch(event.target.value); updateParam("q", event.target.value); }} />
        <button type="button" aria-label={locale === "ar" ? "فتح عوامل التصفية" : "Open filters"} onClick={openFilters} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand-100 text-green-900"><Icon name="filter" className="h-4 w-4" /></button>
      </label>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={openFilters} className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-green-900 bg-green-100 px-3 text-xs font-semibold text-green-900">
          <Icon name="filter" className="h-3.5 w-3.5" />{dictionary.shop.filters}
          {activeFilterCount > 0 ? <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white/20 px-1 text-[9px]">{activeFilterCount}</span> : null}
        </button>
        <ShopDropdown label={locale === "ar" ? "الفئة" : "Category"} value={category ? categoryLabel(category as typeof categories[number]) : undefined} open={activeDropdown === "category"} onOpenChange={(open) => updateDropdown("category", open)} listbox panelLabel={locale === "ar" ? "اختر الفئة" : "Choose category"}>
          {[{ value: "", label: locale === "ar" ? "الكل" : "All" }, ...categories.map((name) => ({ value: name, label: categoryLabel(name) }))].map((option) => (
            <button key={option.value || "all"} type="button" role="option" aria-selected={category === option.value} tabIndex={-1} onClick={() => { updateParam("category", option.value); setActiveDropdown(null); }} className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm hover:bg-green-50 focus-visible:bg-green-50">
              {option.label}{category === option.value ? <span aria-hidden="true">✓</span> : null}
            </button>
          ))}
        </ShopDropdown>
        <ShopDropdown label={locale === "ar" ? "نوع البشرة" : "Skin type"} value={skinType ? skinLabel(skinType as typeof skinTypes[number]) : undefined} open={activeDropdown === "skinType"} onOpenChange={(open) => updateDropdown("skinType", open)} listbox panelLabel={locale === "ar" ? "اختر نوع البشرة" : "Choose skin type"}>
          {[{ value: "", label: locale === "ar" ? "الكل" : "All" }, ...skinTypes.map((name) => ({ value: name, label: skinLabel(name) }))].map((option) => (
            <button key={option.value || "all"} type="button" role="option" aria-selected={skinType === option.value} tabIndex={-1} onClick={() => { updateParam("skinType", option.value); setActiveDropdown(null); }} className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm hover:bg-green-50 focus-visible:bg-green-50">
              {option.label}{skinType === option.value ? <span aria-hidden="true">✓</span> : null}
            </button>
          ))}
        </ShopDropdown>
        <ShopDropdown label={locale === "ar" ? "السعر" : "Price"} value={min > priceFloor || max < priceCeiling ? `${formatCurrency(min, locale)} – ${formatCurrency(max, locale)}` : undefined} open={activeDropdown === "price"} onOpenChange={(open) => updateDropdown("price", open)} panelLabel={locale === "ar" ? "تحديد نطاق السعر" : "Set price range"}>
          <div className="space-y-3">
            <div className="flex justify-between gap-2 text-sm font-semibold"><Price value={Number(minPrice)} locale={locale} /><Price value={Number(maxPrice)} locale={locale} /></div>
            <label className="block text-xs text-muted">{locale === "ar" ? "أقل سعر" : "Minimum price"}
              <input aria-label={locale === "ar" ? "أقل سعر" : "Minimum price"} className="mt-1 w-full accent-green-900" type="range" min={priceFloor} max={Math.max(priceFloor + 1, Number(maxPrice) - 1)} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
            </label>
            <label className="block text-xs text-muted">{locale === "ar" ? "أعلى سعر" : "Maximum price"}
              <input aria-label={locale === "ar" ? "أعلى سعر" : "Maximum price"} className="mt-1 w-full accent-green-900" type="range" min={Math.min(priceCeiling - 1, Number(minPrice) + 1)} max={priceCeiling} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
            </label>
            <Button data-dropdown-close className="w-full" onClick={() => { applyPriceRange(); setActiveDropdown(null); }}>{dictionary.shop.apply}</Button>
          </div>
        </ShopDropdown>
        <ShopDropdown label={locale === "ar" ? "العلامة التجارية" : "Brand"} value={selectedBrands.length ? `${selectedBrands.length}` : undefined} open={activeDropdown === "brand"} onOpenChange={(open) => updateDropdown("brand", open)} panelLabel={locale === "ar" ? "اختر العلامات التجارية" : "Choose brands"}>
          <div className="space-y-1">
            {brands.map((name) => <label key={name} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm hover:bg-green-50">
              <input type="checkbox" checked={selectedBrands.includes(name)} onChange={() => toggleBrand(name)} className="h-4 w-4 accent-green-900" />
              <span>{brandLabel(name)}</span>
            </label>)}
          </div>
        </ShopDropdown>
      </div>

      {activeFilterCount > 0 ? <div className="mt-3 flex flex-wrap items-center gap-2">
        {category ? <button type="button" onClick={() => updateParam("category", "")}><Chip active>{categoryLabel(category as typeof categories[number])} ×</Chip></button> : null}
        {skinType ? <button type="button" onClick={() => updateParam("skinType", "")}><Chip active>{skinLabel(skinType as typeof skinTypes[number])} ×</Chip></button> : null}
        {selectedBrands.map((brandName) => <button key={brandName} type="button" onClick={() => toggleBrand(brandName)}><Chip active>{brandName} ×</Chip></button>)}
        {min > priceFloor || max < priceCeiling ? <button type="button" onClick={clearPriceRange}><Chip active>{min > priceFloor ? (locale === "ar" ? "أكثر من" : "Over") : (locale === "ar" ? "أقل من" : "Under")} <Price value={min > priceFloor ? min : max} locale={locale} /> ×</Chip></button> : null}
        <button type="button" onClick={clearAll} className="ms-auto min-h-9 text-xs font-semibold text-green-900 underline">{dictionary.shop.clear}</button>
      </div> : null}

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">{total} {locale === "ar" ? "منتجاً" : "products"}</p>
          <ShopDropdown label={dictionary.shop.sort} value={sortOptions.find((option) => option.value === sort)?.label} open={activeDropdown === "sort"} onOpenChange={(open) => updateDropdown("sort", open)} listbox panelLabel={dictionary.shop.sort}>
            {sortOptions.map((option) => (
              <button key={option.value || "featured"} type="button" role="option" aria-selected={sort === option.value} tabIndex={-1} onClick={() => { updateParam("sort", option.value); setActiveDropdown(null); }} className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-start text-sm hover:bg-green-50 focus-visible:bg-green-50">
                {option.label}{sort === option.value ? <span aria-hidden="true">✓</span> : null}
              </button>
            ))}
          </ShopDropdown>
        </div>
        <h2 className="sr-only">{dictionary.search.products}</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-3 xl:grid-cols-4">
          {children}
        </div>
        {page > 1 && <Link href={"/" + locale + "/shop?" + previousParams} className="mt-4 inline-block text-green-900">{locale === "ar" ? "الصفحة السابقة" : "Previous page"}</Link>}
        {hasMore ? <div className="mt-6 text-center [overflow-anchor:none]"><Link href={`/${locale}/shop?${loadMoreParams}`} scroll={false} className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-green-900 bg-transparent px-5 text-sm font-semibold text-green-900 transition hover:bg-green-50 md:w-auto">{locale === "ar" ? "الصفحة التالية" : "Next page"}</Link></div> : null}
        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-sand-100 px-3 py-3 text-center text-[9px] leading-4 text-green-900 sm:text-[10px]">
          <div className="flex items-center justify-center gap-1"><Icon name="truck" className="h-4 w-4 shrink-0 text-green-900" /><span>{locale === "ar" ? <>شحن مجاني فوق <Price value={threshold} locale={locale} /></> : <>Free shipping<br />over <Price value={threshold} locale={locale} /></>}</span></div>
          <div className="flex items-center justify-center gap-1"><Icon name="leaf" className="h-4 w-4 shrink-0 text-green-900" /><span>{locale === "ar" ? "تركيبات خالية من القسوة" : <>Cruelty-free<br />formulas</>}</span></div>
          <div className="flex items-center justify-center gap-1"><Icon name="refresh" className="h-4 w-4 shrink-0 text-green-900" /><span>{locale === "ar" ? "إرجاع خلال 30 يوماً" : <>30-day<br />returns</>}</span></div>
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
      }} className="fixed inset-x-0 top-auto bottom-0 m-0 h-[64vh] max-h-[560px] w-full max-w-none overflow-hidden rounded-t-3xl border-0 bg-sand-50 p-0 backdrop:bg-green-900/50">
        <div className="flex h-full flex-col">
          <div className="shrink-0 px-5 pt-3">
            <div className="mx-auto mb-4 h-1 w-11 rounded-full bg-sand-200" />
            <div className="mb-4 flex items-center justify-between border-b border-sand-200 pb-3">
              <div><h2 id="filter-title" className="text-xl font-bold">{dictionary.shop.filters}</h2><p className="mt-1 text-xs text-muted">{locale === "ar" ? `تصفية ${previewCount} منتجات` : `Refine ${previewCount} products`}</p></div>
              <div className="flex items-center gap-3"><button type="button" onClick={reset} className="min-h-10 px-2 text-sm font-semibold text-green-900">{locale === "ar" ? "إعادة ضبط" : "Reset"}</button><button type="button" onClick={() => dialogRef.current?.close()} className="grid h-10 w-10 place-items-center rounded-full bg-sand-100" aria-label={dictionary.common.close}><Icon name="close" /></button></div>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3">{filterControls}</div>
          <div className="shrink-0 bg-sand-50 px-5 pb-3 pt-3">
            <Button className="min-h-[52px] w-full" onClick={() => { applyPriceRange(); dialogRef.current?.close(); }}>{locale === "ar" ? `عرض ${previewCount} نتيجة` : `Show ${previewCount} results`}</Button>
            <button type="button" onClick={clearAll} className="mt-1 min-h-9 w-full text-sm font-semibold text-muted">{locale === "ar" ? "مسح كل عوامل التصفية" : "Clear all filters"}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
