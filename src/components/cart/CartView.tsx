"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { formatCurrency } from "@/lib/i18n/format";
import { removeItem, setPromoCode, setQuantity, selectCartTotals } from "@/store/cartSlice";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function CartView({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.cart.items);
  const totals = useSelector(selectCartTotals);
  const [promo, setPromo] = useState("");
  const [promoError, setPromoError] = useState("");

  const applyPromo = () => {
    const normalized = promo.trim().toUpperCase();
    if (normalized === "UPPING10") {
      dispatch(setPromoCode(normalized));
      setPromoError("");
    } else {
      dispatch(setPromoCode(""));
      setPromoError(locale === "ar" ? "رمز الخصم غير صحيح" : "Invalid promo code");
    }
  };

  if (!items.length) return <div className="container-shell py-20 text-center"><h1 className="text-3xl font-bold">{dictionary.cart.empty}</h1><Link href={`/${locale}/shop`} className="mt-6 inline-block"><Button>{dictionary.nav.shop}</Button></Link></div>;

  return (
    <div className="container-shell py-8">
      <h1 className="mb-6 text-3xl font-bold">{dictionary.cart.title}</h1>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={`${item.productId}-${item.size}`} className="grid grid-cols-[88px_1fr] gap-4 rounded-3xl border border-border bg-white p-3">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-blush"><Image src={item.image} alt={item.name} fill sizes="88px" className="object-cover" /></div>
              <div>
                <div className="flex justify-between gap-3"><h2 className="text-sm font-bold">{item.name}</h2><button type="button" onClick={() => dispatch(removeItem(item.productId))} className="text-xs text-muted underline">{dictionary.common.remove}</button></div>
                <p className="mt-1 text-xs text-muted">{item.size}</p>
                <div className="mt-3 flex items-end justify-between"><QuantityStepper value={item.quantity} onChange={(quantity) => dispatch(setQuantity({ productId:item.productId, quantity }))} label={item.name} /><span className="font-bold text-primary">{formatCurrency(item.price * item.quantity, locale)}</span></div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-3xl border border-border bg-blush-light p-5 lg:sticky lg:top-24">
          <div className="mb-5 flex items-start gap-2"><Input id="promo" label={dictionary.cart.promo} value={promo} error={promoError} onChange={(event) => { setPromo(event.target.value); if (promoError) setPromoError(""); }} /><Button variant="secondary" className="mt-[29px] shrink-0" onClick={applyPromo}>OK</Button></div>
          <dl className="space-y-3 text-sm"><div className="flex justify-between"><dt>{dictionary.cart.subtotal}</dt><dd>{formatCurrency(totals.subtotal, locale)}</dd></div><div className="flex justify-between"><dt>{dictionary.cart.discount}</dt><dd>-{formatCurrency(totals.discount, locale)}</dd></div><div className="flex justify-between"><dt>{dictionary.cart.shipping}</dt><dd>{formatCurrency(totals.shipping, locale)}</dd></div><div className="flex justify-between border-t border-border pt-4 text-lg font-bold"><dt>{dictionary.cart.total}</dt><dd>{formatCurrency(totals.total, locale)}</dd></div></dl>
          <Link href={`/${locale}/checkout`} className="mt-6 block"><Button className="w-full">{dictionary.cart.checkout}</Button></Link>
        </aside>
      </div>
    </div>
  );
}
