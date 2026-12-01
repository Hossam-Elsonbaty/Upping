"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FREE_SHIPPING_THRESHOLD, PRICE_FILTER_MAX, PRICE_FILTER_MIN, type Locale } from "@/lib/i18n/config";
import type { Product } from "@/types/product";
import { formatCurrency } from "@/lib/i18n/format";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";

const categories = ["Lips", "Face", "Eyes", "Skincare"] as const;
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
  const [search, setSearch] = useState("");
  const [showAllBrands, setShowAllBrands] = useState(false);
  const minPrice = priceDraft?.params === paramsString ? priceDraft.min : params.get("minPrice") || String(PRICE_FILTER_MIN);
  const maxPrice = priceDraft?.params === paramsString ? priceDraft.max : params.get("maxPrice") || String(PRICE_FILTER_MAX);
  const setMinPrice = (value: string) => setPriceDraft({ params: paramsString, min: value, max: maxPrice });
  const setMaxPrice = (value: string) => setPriceDraft({ params: paramsString, min: minPrice, max: value });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(paramsString);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== "page") next.delete("page");
    router.push(`/${locale}/shop${next.size ? `?${next}` : ""}`);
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
  const loadMore = () => updateParam("page", String(page + 1));
  const openFilters = () => dialogRef.current?.showModal();

  const skinType = params.get("skinType") || "";
  const brand = params.get("brand") || "";
  const min = Number(params.get("minPrice") || PRICE_FILTER_MIN);
  const max = Number(params.get("maxPrice") || PRICE_FILTER_MAX);
  const activeFilterCount = Number(Boolean(category)) + Number(Boolean(skinType)) + Number(Boolean(brand)) + Number(min > PRICE_FILTER_MIN || max < PRICE_FILTER_MAX);
  const filtered = products.filter((product) =>
    (!category || product.category === category) &&
    (!skinType || product.skinTypes.includes(skinType as Product["skinTypes"][number])) &&
    (!brand || product.brand === brand) &&
    product.price >= min && product.price <= max &&
    (!search || `${product.name_en} ${product.name_ar} ${product.brand}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())),
  );
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "offers") return Number(Boolean(b.compareAtPrice)) - Number(Boolean(a.compareAtPrice));
    if (sort === "new") return Number(b.id) - Number(a.id);
    return 0;
  });
  const visibleProducts = sorted.slice(0, page * pageSize);
  const previewCount = products.filter((product) =>
    (!category || product.category === category) &&
    (!skinType || product.skinTypes.includes(skinType as Product["skinTypes"][number])) &&
    (!brand || product.brand === brand) &&
    product.price >= Number(minPrice) && product.price <= Number(maxPrice) &&
    (!search || `${product.name_en} ${product.name_ar} ${product.brand}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())),
  ).length;

  const categoryLabel = (name: typeof categories[number]) => locale === "ar"
    ? ({ Lips:"شفاه", Face:"وجه", Eyes:"عيون", Skincare:"العناية بالبشرة" } as const)[name]
    : name;
  const skinLabel = (name: typeof skinTypes[number]) => locale === "ar"
    ? ({ Dry:"جافة", Oily:"دهنية", Combination:"مختلطة", Sensitive:"حساسة" } as const)[name]
    : name;
  const shownBrands = showAllBrands ? brands : brands.slice(0, 3);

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
        <div className="mb-1 flex justify-between text-xs font-semibold text-primary"><span>{formatCurrency(Number(minPrice), locale)}</span><span>{formatCurrency(Number(maxPrice), locale)}</span></div>
        <div className="relative h-7">
          <div className="absolute inset-x-0 top-3 h-1 rounded-full bg-border" />
          <div className="absolute top-3 h-1 rounded-full bg-primary" style={{ left: `${(Number(minPrice) - PRICE_FILTER_MIN) / (PRICE_FILTER_MAX - PRICE_FILTER_MIN) * 100}%`, right: `${(PRICE_FILTER_MAX - Number(maxPrice)) / (PRICE_FILTER_MAX - PRICE_FILTER_MIN) * 100}%` }} />
          <input aria-label={locale === "ar" ? "أقل سعر" : "Minimum price"} className="pointer-events-none absolute inset-0 h-7 w-full cursor-pointer appearance-none bg-transparent accent-primary [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white" type="range" min={PRICE_FILTER_MIN} max={Math.max(PRICE_FILTER_MIN + 1, Number(maxPrice) - 1)} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} style={{ zIndex: Number(minPrice) > PRICE_FILTER_MAX / 2 ? 5 : 3 }} />
          <input aria-label={locale === "ar" ? "أعلى سعر" : "Maximum price"} className="pointer-events-none absolute inset-0 h-7 w-full cursor-pointer appearance-none bg-transparent accent-primary [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white" type="range" min={Math.min(PRICE_FILTER_MAX - 1, Number(minPrice) + 1)} max={PRICE_FILTER_MAX} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} style={{ zIndex: Number(minPrice) > PRICE_FILTER_MAX / 2 ? 3 : 5 }} />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted"><span>{formatCurrency(PRICE_FILTER_MIN, locale)}</span><span>{formatCurrency(PRICE_FILTER_MAX, locale)}</span></div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{locale === "ar" ? "العلامة التجارية" : "Brand"}</legend>
        <div className="flex flex-wrap gap-2">
          {shownBrands.map((name) => <button key={name} type="button" aria-pressed={brand === name} onClick={() => updateParam("brand", brand === name ? "" : name)}><Chip active={brand === name}>{name}</Chip></button>)}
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
        <input aria-label={dictionary.nav.search} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted" placeholder={locale === "ar" ? "ابحثي عن المنتجات" : "Search shades, brands, products"} value={search} onChange={(event) => setSearch(event.target.value)} />
        <button type="button" aria-label={locale === "ar" ? "فتح عوامل التصفية" : "Open filters"} onClick={openFilters} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blush-light text-primary"><Icon name="filter" className="h-4 w-4" /></button>
      </label>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={openFilters} className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-white">
          <Icon name="filter" className="h-3.5 w-3.5" />{dictionary.shop.filters}
          {activeFilterCount > 0 ? <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white/20 px-1 text-[9px]">{activeFilterCount}</span> : null}
        </button>
        {[locale === "ar" ? "الفئة" : "Category", locale === "ar" ? "نوع البشرة" : "Skin type", locale === "ar" ? "السعر" : "Price", locale === "ar" ? "العلامة التجارية" : "Brand"].map((label) => (
          <button key={label} type="button" onClick={openFilters} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-white px-3 text-xs font-medium">
            {label}<Icon name="chevron" className="h-3 w-3 rotate-90 text-muted" />
          </button>
        ))}
      </div>

      {activeFilterCount > 0 ? <div className="mt-3 flex flex-wrap items-center gap-2">
        {category ? <button type="button" onClick={() => updateParam("category", "")}><Chip active>{categoryLabel(category as typeof categories[number])} ×</Chip></button> : null}
        {skinType ? <button type="button" onClick={() => updateParam("skinType", "")}><Chip active>{skinLabel(skinType as typeof skinTypes[number])} ×</Chip></button> : null}
        {brand ? <button type="button" onClick={() => updateParam("brand", "")}><Chip active>{brand} ×</Chip></button> : null}
        {min > PRICE_FILTER_MIN || max < PRICE_FILTER_MAX ? <button type="button" onClick={clearPriceRange}><Chip active>{min > PRICE_FILTER_MIN ? `${locale === "ar" ? "أكثر من" : "Over"} ${formatCurrency(min, locale)}` : `${locale === "ar" ? "أقل من" : "Under"} ${formatCurrency(max, locale)}`} ×</Chip></button> : null}
        <button type="button" onClick={clearAll} className="ms-auto min-h-9 text-xs font-semibold text-primary underline">{dictionary.shop.clear}</button>
      </div> : null}

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">{sorted.length} {locale === "ar" ? "منتجاً" : "products"}</p>
          <label className="flex min-h-9 items-center gap-2 rounded-full border border-border bg-white px-3 text-xs">
            <span className="font-semibold">{dictionary.shop.sort}:</span>
            <select aria-label={dictionary.shop.sort} className="max-w-28 bg-transparent font-semibold" value={sort} onChange={(event) => updateParam("sort", event.target.value)}>
              <option value="">{locale === "ar" ? "مقترح" : "Featured"}</option>
              <option value="price-low">{locale === "ar" ? "السعر: الأقل" : "Price: low to high"}</option>
              <option value="price-high">{locale === "ar" ? "السعر: الأعلى" : "Price: high to low"}</option>
              <option value="rating">{locale === "ar" ? "الأعلى تقييماً" : "Top rated"}</option>
              <option value="offers">{locale === "ar" ? "العروض" : "Offers"}</option>
            </select>
          </label>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} locale={locale} priority={index < 2} />)}
        </div>
        {visibleProducts.length < sorted.length ? <div className="mt-6 text-center"><Button variant="secondary" className="w-full" onClick={loadMore}>{dictionary.shop.loadMore}</Button></div> : null}
        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-blush-light px-3 py-3 text-center text-[9px] leading-4 text-plum sm:text-[10px]">
          <div className="flex items-center justify-center gap-1"><Icon name="truck" className="h-4 w-4 shrink-0 text-primary" /><span>{locale === "ar" ? <>شحن مجاني فوق {formatCurrency(FREE_SHIPPING_THRESHOLD, locale)}</> : <>Free shipping<br />over {formatCurrency(FREE_SHIPPING_THRESHOLD, locale)}</>}</span></div>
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
