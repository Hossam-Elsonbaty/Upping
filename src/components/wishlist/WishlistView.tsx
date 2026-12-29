"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { useEffect, useState } from "react";
import { lookupProducts } from "@/lib/api/discovery";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function WishlistView({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const ids = useSelector((state: RootState) => state.wishlist);
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    lookupProducts(ids, controller.signal).then((result) => {
      if (!controller.signal.aborted) setProducts(result);
    }).catch(() => {});
    return () => controller.abort();
  }, [ids]);
  const saved = products.filter((product) => ids.includes(product.id));

  return <div className="product-section-shell py-8">
    <h1 className="mb-6 text-3xl font-bold">{dictionary.nav.wishlist}</h1>
    {saved.length ? <><h2 className="sr-only">{dictionary.search.products}</h2><div className="grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-3 xl:grid-cols-4">{saved.map((product) => <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} />)}</div></> :
      <div className="rounded-3xl border border-sand-200 bg-white py-16 text-center"><p className="text-muted">{locale === "ar" ? "قائمة مفضلاتك فارغة" : "Your wishlist is empty"}</p><Link href={`/${locale}/shop`} className="mt-5 inline-block"><Button>{dictionary.nav.shop}</Button></Link></div>}
  </div>;
}
