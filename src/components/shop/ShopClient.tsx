"use client";

import { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function ShopClient({ locale, products, dictionary }: { locale: Locale; products: Product[]; dictionary: Dictionary }) {
  const router = useRouter();
  const params = useSearchParams();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const category = params.get("category") || "";
  const sort = params.get("sort") || "";
  const page = Number(params.get("page") || "1");

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.push(`/${locale}/shop${next.size ? `?${next}` : ""}`);
  };

  const resetFilters = () => router.push(`/${locale}/shop`);
  const loadMore = () => updateParam("page", String(page + 1));

  const categories = ["Lips", "Face", "Eyes", "Skincare"];
  const filtered = category ? products.filter((product) => product.category === category) : products;
  const sorted = [...filtered].sort((a, b) => sort === "price-low" ? a.price-b.price : sort === "price-high" ? b.price-a.price : sort === "rating" ? b.rating-a.rating : 0);

  const filters = (
    <div className="space-y-6">
      <fieldset><legend className="mb-3 text-sm font-bold">{dictionary.nav.shop}</legend><div className="flex flex-wrap gap-2">
        {categories.map((name) => <button key={name} type="button" onClick={() => updateParam("category", category === name ? "" : name)}><Chip active={category === name}>{locale === "ar" ? ({Lips:"شفاه",Face:"وجه",Eyes:"عيون",Skincare:"العناية بالبشرة"} as Record<string,string>)[name] : name}</Chip></button>)}
      </div></fieldset>
      <fieldset><legend className="mb-3 text-sm font-bold">{dictionary.shop.sort}</legend><div className="grid gap-2">
        {[["", "Featured"], ["price-low", "Price: low to high"], ["price-high", "Price: high to low"], ["rating", "Top rated"]].map(([value, label]) => (
          <label key={value} className="flex min-h-11 items-center gap-3"><input type="radio" name="sort" checked={sort === value} onChange={() => updateParam("sort", value)} />{label}</label>
        ))}
      </div></fieldset>
    </div>
  );

  return (
    <div className="container-shell py-6">
      <div className="mb-5 flex items-center justify-between"><h1 className="text-3xl font-bold">{dictionary.shop.title}</h1><button type="button" onClick={() => dialogRef.current?.showModal()} className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-white px-4 text-sm lg:hidden"><Icon name="filter" className="h-4 w-4" />{dictionary.shop.filters}</button></div>
      {category ? <div className="mb-5 flex gap-2"><button type="button" onClick={() => updateParam("category", "")}><Chip active>{category}<span className="ms-2">×</span></Chip></button></div> : null}
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block"><h2 className="mb-5 text-lg font-bold">{dictionary.shop.filters}</h2>{filters}<button type="button" onClick={resetFilters} className="mt-5 min-h-11 text-sm font-semibold text-primary underline">{dictionary.shop.clear}</button></aside>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
          {sorted.map((product) => <ProductCard key={product.id} product={product} locale={locale} />)}
        </div>
      </div>
      {sorted.length >= 8 && page < 2 ? <div className="mt-10 text-center"><Button variant="secondary" onClick={loadMore}>{dictionary.shop.loadMore}</Button></div> : null}
      <dialog ref={dialogRef} aria-modal="true" className="fixed bottom-0 m-0 mt-auto max-h-[85vh] w-full max-w-none rounded-t-3xl border-0 bg-cream p-6 backdrop:bg-plum/30">
        <div className="mx-auto mb-5 h-1 w-12 rounded-full bg-border" />
        <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">{dictionary.shop.filters}</h2><button type="button" onClick={() => dialogRef.current?.close()} className="grid h-11 w-11 place-items-center" aria-label={dictionary.common.close}><Icon name="close" /></button></div>
        {filters}
          <button type="button" onClick={resetFilters} className="mt-4 min-h-11 w-full text-sm font-semibold text-primary underline">{dictionary.shop.clear}</button>
        <Button className="mt-6 w-full" onClick={() => dialogRef.current?.close()}>{dictionary.shop.apply}</Button>
      </dialog>
    </div>
  );
}
