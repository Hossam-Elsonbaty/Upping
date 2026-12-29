"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import type { Product } from "@/types/product";
import { getDefaultSize } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import { mockMode } from "@/lib/api/client";
import { addItem } from "@/store/cartSlice";
import { useToast } from "@/components/ui/ToastViewport";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { Price } from "@/components/ui/Price";
import { PriceTag } from "@/components/ui/PriceTag";

export function ProductActions({ product, locale, dictionary }: { product: Product; locale: Locale; dictionary: Dictionary }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const [selectedSizeId, setSelectedSizeId] = useState(() => getDefaultSize(product)?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const selectedSize = product.sizes.find((size) => size.id === selectedSizeId);
  const price = selectedSize?.price ?? product.price;
  const compareAtPrice = selectedSize ? selectedSize.compareAtPrice : product.compareAtPrice;
  const inStock = product.inStock && (selectedSize?.inStock ?? true);
  const savings = !mockMode ? (selectedSize?.discountPercent ?? product.discountPercent) : compareAtPrice && compareAtPrice > price
    ? Math.round((1 - price / compareAtPrice) * 100)
    : null;

  const add = () => {
    if (!inStock) return;
    dispatch(addItem({
      productId: product.id,
      ...(mockMode ? {
      slug: product.slug,
      name,
      price,
      image: product.images[0],
      size: selectedSize ? (locale === "ar" ? selectedSize.label_ar : selectedSize.label_en) : undefined,
      sizeId: selectedSize?.id,
      } : { variantId: selectedSize?.id }),
      quantity,
    }));
    showToast("bag-added");
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <PriceTag price={price} compareAtPrice={compareAtPrice} locale={locale} />
        {savings ? <span className="rounded-full bg-gold-500 px-2 py-1 text-xs font-bold text-green-900">{locale === "ar" ? `خصم ${savings}%` : `Save ${savings}%`}</span> : null}
        <span className={`ms-auto text-xs font-semibold ${inStock ? "text-success" : "text-muted"}`}>
          ● {inStock ? dictionary.product.inStock : dictionary.product.outOfStock}
        </span>
      </div>
      {product.sizes.length > 0 ? (
        <fieldset className="rounded-2xl border border-sand-200 bg-white p-3">
          <legend className="px-2 text-xs font-bold">{dictionary.product.size}</legend>
          <div className="grid grid-cols-2 gap-2">
            {product.sizes.map((item) => {
              const label = locale === "ar" ? item.label_ar : item.label_en;
              const selected = selectedSizeId === item.id;
              return (
                <label key={item.id} className="relative block min-w-0 cursor-pointer">
                  <input
                    type="radio"
                    name={`product-size-${product.id}`}
                    value={item.id}
                    checked={selected}
                    onChange={() => setSelectedSizeId(item.id)}
                    className="peer sr-only"
                  />
                  <span className={`flex min-h-11 flex-col justify-center rounded-xl border px-3 text-start text-xs peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green-900 ${selected ? "border-green-900 bg-green-100" : "border-border-input"}`}>
                    <span className="block font-semibold">{label}</span>
                    <span className="text-xs text-muted"><Price value={item.price} locale={locale} /></span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}
      <div className="mt-3 flex items-center justify-between border-t border-sand-200 pt-3">
        <div><p className="text-xs font-semibold">{dictionary.product.quantity}</p><p className="mt-1 text-xs text-muted">{dictionary.product.limit}</p></div>
        <QuantityStepper value={quantity} onChange={setQuantity} label={dictionary.product.quantity} compact />
      </div>
      <div className="mt-4">
        <Button className="!hidden w-full md:!inline-flex" onClick={add} disabled={!inStock}>{dictionary.product.add}</Button>
        <div className="fixed inset-x-0 bottom-16 z-40 border-t border-sand-200 bg-sand-50/95 px-4 py-3 shadow-[0_-8px_24px_color-mix(in_srgb,var(--green-900)_8%,transparent)] backdrop-blur min-[375px]:px-[34px] md:hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="shrink-0">
              <span className="block text-xs uppercase tracking-[0.14em] text-muted">{mockMode ? (locale === "ar" ? "الإجمالي" : "Total") : (locale === "ar" ? "سعر الوحدة" : "Unit price")}</span>
              <span className={savings ? "text-base font-bold text-gold-700" : "text-base font-bold"}><Price value={mockMode ? price * quantity : price} locale={locale} /></span>
            </div>
            <Button className="min-w-0 flex-1 gap-2 min-[375px]:w-[184px] min-[375px]:flex-none" onClick={add} disabled={!inStock}>
              <Icon name="bag" className="h-4 w-4" />{dictionary.product.add}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
