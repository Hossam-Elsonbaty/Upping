"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import type { Product } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import { addItem } from "@/store/cartSlice";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Chip } from "@/components/ui/Chip";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function ProductActions({ product, locale, dictionary }: { product: Product; locale: Locale; dictionary: Dictionary }) {
  const dispatch = useDispatch();
  const [size, setSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const name = locale === "ar" ? product.name_ar : product.name_en;

  const add = () => dispatch(addItem({ productId: product.id, slug: product.slug, name, price: product.price, image: product.images[0], quantity, size }));

  return <div>
    <fieldset className="mb-5"><legend className="mb-3 text-sm font-bold">{dictionary.product.size}</legend><div className="flex flex-wrap gap-2">{product.sizes.map((item) => <button type="button" key={item} onClick={() => setSize(item)}><Chip active={size === item}>{item}</Chip></button>)}</div></fieldset>
    <div className="mb-6"><p className="mb-3 text-sm font-bold">{dictionary.product.quantity}</p><QuantityStepper value={quantity} onChange={setQuantity} label={dictionary.product.quantity} /><p className="mt-2 text-xs text-muted">{dictionary.product.limit}</p></div>
    <div>
      <Button className="hidden w-full md:flex" onClick={add}>{dictionary.product.add}</Button>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-cream p-3 md:hidden"><Button className="w-full" onClick={add}>{dictionary.product.add}</Button></div>
    </div>
  </div>;
}
