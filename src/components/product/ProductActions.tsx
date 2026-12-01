"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import type { Product } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import { addItem } from "@/store/cartSlice";
import { addToast } from "@/store/toastSlice";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { Price } from "@/components/ui/Price";

export function ProductActions({ product, locale, dictionary }: { product: Product; locale: Locale; dictionary: Dictionary }) {
  const dispatch = useDispatch();
  const [size, setSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const name = locale === "ar" ? product.name_ar : product.name_en;

  const add = () => {
    dispatch(addItem({ productId: product.id, slug: product.slug, name, price: product.price, image: product.images[0], quantity, size }));
    dispatch(addToast({ id: `${Date.now()}-${Math.random()}`, kind: "bag-added" }));
  };

  return <div>
    <fieldset className="rounded-2xl border border-border bg-white p-3">
      <legend className="px-2 text-xs font-bold">{dictionary.product.size}</legend>
      <div className="grid grid-cols-2 gap-2">
        {product.sizes.map((item, index) => <button type="button" key={item} onClick={() => setSize(item)} aria-pressed={size === item} className={`min-h-11 rounded-xl border px-3 text-start text-xs ${size === item ? "border-primary bg-blush-light" : "border-border"}`}>
          <span className="block font-semibold">{item}</span><span className="text-xs text-muted"><Price value={product.price + index * 180} locale={locale} /></span>
        </button>)}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <div><p className="text-xs font-semibold">{dictionary.product.quantity}</p><p className="mt-1 text-xs text-muted">{dictionary.product.limit}</p></div>
        <QuantityStepper value={quantity} onChange={setQuantity} label={dictionary.product.quantity} compact />
      </div>
    </fieldset>
    <div className="mt-4">
      <Button className="!hidden w-full md:!inline-flex" onClick={add}>{dictionary.product.add}</Button>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-cream/95 px-4 py-3 shadow-[0_-8px_24px_rgba(50,34,42,0.08)] backdrop-blur min-[375px]:px-[34px] md:hidden">
        <div className="flex items-center justify-between gap-4">
          <div className="shrink-0"><span className="block text-xs uppercase tracking-[0.14em] text-muted">{locale === "ar" ? "الإجمالي" : "Total"}</span><span className="text-base font-bold"><Price value={product.price * quantity} locale={locale} /></span></div>
          <Button className="min-w-0 flex-1 gap-2 min-[375px]:w-[184px] min-[375px]:flex-none" onClick={add}><Icon name="bag" className="h-4 w-4" />{dictionary.product.add}</Button>
        </div>
      </div>
    </div>
  </div>;
}
