"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FREE_SHIPPING_THRESHOLD, type Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { Price } from "@/components/ui/Price";
import { removeItem, setPromoCode, setQuantity, selectCartTotals } from "@/store/cartSlice";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function CartView({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.cart.items);
  const promoCode = useSelector((state: RootState) => state.cart.promoCode);
  const totals = useSelector(selectCartTotals);
  const [promo, setPromo] = useState("");
  const [promoError, setPromoError] = useState("");
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);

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

  if (!items.length) return <div className="cart-page container-shell py-20 text-center"><h1 className="text-3xl font-bold">{dictionary.cart.empty}</h1><Link href={`/${locale}/shop`} className="mt-6 inline-block"><Button>{dictionary.nav.shop}</Button></Link></div>;

  return (
    <div className="cart-page container-shell max-w-5xl py-5">
      <header className="mb-4">
        <div className="flex items-center gap-3">
          <Link href={`/${locale}/shop`} aria-label={locale === "ar" ? "العودة للتسوق" : "Back to shop"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand-100">
            <Icon name="chevron" className={`h-4 w-4 ${locale === "ar" ? "" : "rotate-180"}`} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{dictionary.cart.title}</h1>
            <p className="mt-1 text-xs text-muted">{quantity} {locale === "ar" ? "منتجات" : "items"} · {totals.shipping === 0 ? (locale === "ar" ? "تم تفعيل الشحن المجاني" : "Free shipping unlocked") : (locale === "ar" ? <>أضيفي المزيد للشحن المجاني فوق <Price value={FREE_SHIPPING_THRESHOLD} locale={locale} /></> : <>Free shipping over <Price value={FREE_SHIPPING_THRESHOLD} locale={locale} /></>)}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        <section>
          <ul className="space-y-2.5">
            {items.map((item) => (
              <li key={`${item.productId}-${item.sizeId ?? item.size ?? ""}`} className="grid grid-cols-[68px_minmax(0,1fr)] gap-3 rounded-2xl border border-sand-200 bg-white p-2.5 sm:grid-cols-[72px_minmax(0,1fr)]">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-sand-100"><Image src={item.image || "/favicon.ico"} alt={item.name ?? ""} fill unoptimized sizes="72px" className="object-cover" /></div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0"><h2 className="truncate text-xs font-bold">{item.name}</h2>{item.size ? <p className="mt-1 text-[10px] text-green-900">{item.size}</p> : null}</div>
                    <button type="button" onClick={() => dispatch(removeItem({ productId: item.productId, sizeId: item.sizeId, size: item.size }))} className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted hover:bg-green-50" aria-label={`${dictionary.common.remove} ${item.name}${item.size ? `, ${item.size}` : ""}`}><Icon name="close" className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="mt-1.5 flex items-end justify-between gap-2">
                    <QuantityStepper compact value={item.quantity} onChange={(nextQuantity) => dispatch(setQuantity({ productId:item.productId, sizeId:item.sizeId, size:item.size, quantity:nextQuantity }))} label={`${item.name}${item.size ? `, ${item.size}` : ""}`} />
                    <span className="text-xs font-bold"><Price value={(item.price ?? 0) * item.quantity} locale={locale} /></span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-3">
            <div className={`flex min-h-14 items-center gap-2 rounded-2xl border bg-white px-3 ${promoError ? "border-error" : "border-border-input"}`}>
              <span aria-hidden="true" className="text-green-900">◇</span>
              <input id="promo" aria-label={dictionary.cart.promo} aria-invalid={Boolean(promoError)} aria-describedby={promoError ? "promo-error" : undefined} className="min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted" placeholder={locale === "ar" ? "أدخلي رمز الخصم" : "Enter promo code"} value={promo} onChange={(event) => { setPromo(event.target.value); if (promoError) setPromoError(""); }} />
              <Button variant="secondary" className="min-h-9 shrink-0 px-4 text-xs" onClick={applyPromo}>{locale === "ar" ? "تطبيق" : "Apply"}</Button>
            </div>
            {promoError ? <p id="promo-error" role="alert" className="mt-1 text-xs text-error">{promoError}</p> : null}
          </div>

          {promoCode === "UPPING10" ? <div className="mt-2 flex items-center justify-between rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-[10px]">
            <span className="flex items-center gap-2 font-semibold text-green-900"><span aria-hidden="true">▣</span>UPPING10 {locale === "ar" ? "مفعل" : "applied"} · -<Price value={totals.discount} locale={locale} /></span>
            <button type="button" onClick={() => dispatch(setPromoCode(""))} className="underline text-muted">{locale === "ar" ? "إزالة" : "Remove"}</button>
          </div> : null}
        </section>

        <aside className="h-fit rounded-2xl border border-sand-200 bg-white p-4 lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">{locale === "ar" ? "ملخص الطلب" : "Order Summary"}</h2><span className="text-[10px] text-muted">{quantity} {locale === "ar" ? "منتجات" : "items"}</span></div>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between"><dt>{dictionary.cart.subtotal}</dt><dd className="font-semibold"><Price value={totals.subtotal} locale={locale} /></dd></div>
            <div className="flex justify-between"><dt>{dictionary.cart.shipping}</dt><dd className="font-semibold">{totals.shipping === 0 ? (locale === "ar" ? "مجاني" : "Free") : <Price value={totals.shipping} locale={locale} />}</dd></div>
            <div className="flex justify-between text-green-900"><dt>{dictionary.cart.discount}</dt><dd className="font-semibold">-<Price value={totals.discount} locale={locale} /></dd></div>
            <div className="flex justify-between border-t border-sand-200 pt-3 text-base font-bold"><dt>{dictionary.cart.total}</dt><dd className="text-green-900"><Price value={totals.total} locale={locale} /></dd></div>
          </dl>
          <p className="mt-2 text-[9px] text-muted">{locale === "ar" ? "الضرائب والرسوم تحسب عند التوصيل" : "Taxes included · Duties calculated at delivery"}</p>
          <Link href={`/${locale}/checkout`} className="mt-3 block"><Button className="w-full">{dictionary.cart.checkout} · <Price value={totals.total} locale={locale} /> <span aria-hidden="true" className="ms-2">→</span></Button></Link>
          <p className="mt-2 flex items-center justify-center gap-1 text-[9px] text-muted"><span aria-hidden="true">♙</span>{locale === "ar" ? "دفع آمن · إرجاع مجاني خلال ٣٠ يوماً" : "Secure payment · Free returns within 30 days"}</p>
        </aside>
      </div>

      <div className="py-4 text-center"><Link href={`/${locale}/shop`} className="text-xs font-semibold text-green-900 underline">{locale === "ar" ? "متابعة التسوق" : "Continue shopping"}</Link></div>
    </div>
  );
}
