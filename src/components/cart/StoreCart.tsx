"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { StoreError, type StoreSchema } from "@/lib/api/client";
import { storeErrorMessage } from "@/lib/api/errors";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { removeItem, setPromoCode, setQuantity } from "@/store/cartSlice";
import { OrderTotals } from "./OrderTotals";
import { useStoreQuote } from "./useStoreQuote";

export function StoreCart({ locale, dictionary, config }: { locale: Locale; dictionary: Dictionary; config: StoreSchema<"ConfigRow"> }) {
  const { items, quote, error, loading } = useStoreQuote();
  const [promo, setPromo] = useState("");
  const dispatch = useDispatch();
  const ar = locale === "ar";
  const promoError = error instanceof StoreError && error.details?.code === "PROMO_INVALID";

  if (!items.length) return <div className="cart-page container-shell py-20 text-center">
    <h1 className="text-3xl font-bold">{dictionary.cart.empty}</h1>
    <Link href={`/${locale}/shop`} className="mt-6 inline-block text-green-900 underline">{dictionary.nav.shop}</Link>
  </div>;

  return <div className="cart-page container-shell max-w-5xl py-7">
    <Link href={`/${locale}/shop`} className="text-sm text-green-900 underline">{dictionary.nav.shop}</Link>
    <h1 className="mb-4 mt-2 text-2xl font-bold">{dictionary.cart.title}</h1>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="min-w-0 space-y-3">
        {loading && <p role="status" className="text-sm text-muted">{ar ? "جارٍ تحديث المجموع…" : "Updating totals…"}</p>}
        {error != null && !promoError && <p role="alert" className="rounded-xl bg-error-bg p-3 text-sm text-error">{storeErrorMessage(error, locale)}</p>}
        <ul className="space-y-3">
          {items.map((item, index) => {
            const line = quote?.items.find((entry) => entry.variantId === item.variantId);
            const title = line?.name[locale] || (ar ? `المنتج ${index + 1}` : `Item ${index + 1}`);
            return <li key={item.variantId} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 rounded-2xl border border-sand-200 bg-white p-3">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-sand-100">
                {line?.image && <Image src={line.image} alt="" fill sizes="64px" unoptimized={line.image.startsWith("/api/")} className="object-cover" />}
              </div>
              <div className="min-w-0">
                <div className="flex justify-between gap-2">
                  <h2 className="min-w-0 break-words text-sm font-bold">{title}</h2>
                  <button type="button" className="text-xs text-green-900 underline" onClick={() => dispatch(removeItem(item))}
                    aria-label={`${dictionary.common.remove} ${title}`}>{dictionary.common.remove}</button>
                </div>
                {line?.label[locale] && <p className="text-xs text-muted">{line.label[locale]}</p>}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                  <QuantityStepper compact value={item.quantity} max={Math.min(3, config.maxQuantity)}
                    onChange={(quantity) => dispatch(setQuantity({ ...item, quantity }))} label={title} />
                  {line && <Price value={line.lineTotal} locale={locale} />}
                </div>
              </div>
            </li>;
          })}
        </ul>
        <form onSubmit={(event) => { event.preventDefault(); dispatch(setPromoCode(promo.trim())); }}
          className="flex items-end gap-2 rounded-2xl border border-sand-200 bg-white p-3">
          <label className="grid min-w-0 flex-1 gap-1 text-sm font-semibold">
            {dictionary.cart.promo}
            <input className="min-h-11 min-w-0 rounded-xl border border-border-input px-3" value={promo}
              onChange={(event) => setPromo(event.target.value)} maxLength={64} />
          </label>
          <Button type="submit" variant="secondary">{ar ? "تطبيق" : "Apply"}</Button>
        </form>
        {promoError && <p role="alert" className="text-sm text-error">{storeErrorMessage(error, locale)}</p>}
        {quote?.promo && <p role="status" className="text-sm text-success bg-success-bg">{quote.promo.code} {ar ? "مفعل" : "applied"}</p>}
        {(quote?.promo || promoError) && <button type="button" onClick={() => { setPromo(""); dispatch(setPromoCode("")); }}
          className="text-sm text-green-900 underline">{ar ? "إزالة رمز الخصم" : "Remove promo code"}</button>}
      </section>
      <aside className="h-fit rounded-2xl border border-sand-200 bg-white p-4">
        <h2 className="mb-4 font-bold">{ar ? "ملخص الطلب" : "Order Summary"}</h2>
        <OrderTotals quote={quote} locale={locale} dictionary={dictionary} />
        {quote && <Link href={`/${locale}/checkout`} className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-green-900 px-4 font-bold text-sand-100">
          {dictionary.cart.checkout}
        </Link>}
      </aside>
    </div>
  </div>;
}

