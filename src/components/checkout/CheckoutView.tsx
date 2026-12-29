"use client";

import { Logo } from "@/components/ui/Logo";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { selectCartTotals } from "@/store/cartSlice";
import { Price } from "@/components/ui/Price";
import { isValidPhone } from "@/lib/utils/validators";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function CheckoutView({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const totals = useSelector(selectCartTotals);
  const items = useSelector((state: RootState) => state.cart.items);
  const user = useSelector((state: RootState) => state.auth.user);
  const [placed, setPlaced] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const isArabic = locale === "ar";

  if (placed) return <div className="checkout-page container-shell py-20 text-center"><Logo centered /><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-bg text-2xl text-success">✓</div><h1 className="mt-6 text-3xl font-bold">{isArabic ? "تم الطلب بنجاح" : "Order placed"}</h1></div>;

  return (
    <div className="checkout-page container-shell max-w-5xl py-5">
      <header className="mb-4 flex items-center gap-3">
        <Link href={`/${locale}/cart`} aria-label={isArabic ? "العودة إلى الحقيبة" : "Back to bag"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand-100">
          <Icon name="chevron" className={`h-4 w-4 ${isArabic ? "" : "rotate-180"}`} />
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-900">{isArabic ? "دفع آمن" : "Secure checkout"}</p>
          <h1 className="mt-0.5 text-xl font-bold">{isArabic ? "التوصيل والدفع" : "Delivery & Payment"}</h1>
          <p className="mt-1 text-xs text-muted">{isArabic ? "الدفع كزائرة · سريع وآمن" : "Guest checkout · about 2 minutes · no account needed"}</p>
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6">
        <form id="checkout-form" noValidate onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const next: Record<string, string> = {};
          if (String(data.get("name") || "").trim().length < 2) next.name = isArabic ? "أدخلي الاسم الكامل" : "Enter your full name";
          if (!isValidPhone(String(data.get("phone") || ""))) next.phone = isArabic ? "رقم الهاتف غير صحيح" : "Enter a valid phone number";
          if (String(data.get("address") || "").trim().length < 5) next.address = isArabic ? "أدخلي عنواناً صحيحاً" : "Enter a complete address";
          setErrors(next);
          if (Object.keys(next).length) setSubmitError(isArabic ? "يرجى تصحيح الحقول الموضحة" : "Please correct the highlighted fields");
          else { setSubmitError(""); setPlaced(true); }
        }} className="space-y-3">
          {submitError ? <p role="alert" className="rounded-xl bg-error-bg px-4 py-3 text-xs text-error">{submitError}</p> : null}
          <section className="rounded-2xl border border-sand-200 bg-white p-4">
            <header className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold"><span className="grid h-8 w-8 place-items-center rounded-full bg-sand-100 text-green-900"><Icon name="user" className="h-4 w-4" /></span>{isArabic ? "عنوان التوصيل" : "Shipping Address"}</h2>
              <span className="text-xs font-semibold text-green-900">{dictionary.checkout.guest}</span>
            </header>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input id="name" name="name" label={dictionary.auth.name} autoComplete="name" defaultValue={user?.name || ""} error={errors.name} />
              <Input id="phone" name="phone" label={dictionary.auth.phone} type="tel" autoComplete="tel" error={errors.phone} />
              <div className="sm:col-span-2"><Input id="address" name="address" label={isArabic ? "العنوان" : "Address"} autoComplete="street-address" error={errors.address} /></div>
            </div>
          </section>

          <fieldset className="rounded-2xl border border-sand-200 bg-white p-4">
            <legend className="px-1 text-sm font-bold">{dictionary.checkout.delivery}</legend>
            <label className="flex min-h-[58px] items-center gap-3 rounded-xl border-2 border-green-900 bg-green-100 px-3 py-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-green-900"><Icon name="truck" className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="block text-xs font-semibold">{dictionary.checkout.standard}</span><span className="block text-xs text-muted">{isArabic ? "يصل خلال ٣–٥ أيام عمل" : "Arrives in 3–5 business days"}</span></span>
              <span className="text-xs font-semibold">{totals.shipping === 0 ? (isArabic ? "مجاني" : "Free") : <Price value={totals.shipping} locale={locale} />}</span>
              <input className="accent-green-900" type="radio" name="delivery" value="standard" defaultChecked aria-label={dictionary.checkout.standard} />
            </label>
          </fieldset>

          <fieldset className="rounded-2xl border border-sand-200 bg-white p-4">
            <legend className="px-1 text-sm font-bold">{dictionary.checkout.payment}</legend>
            <label className="flex min-h-[58px] items-center gap-3 rounded-xl border-2 border-green-900 bg-green-100 px-3 py-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-green-900" aria-hidden="true">▣</span>
              <span className="min-w-0 flex-1"><span className="block text-xs font-semibold">{dictionary.checkout.cod}</span><span className="block text-xs text-muted">{dictionary.checkout.payReceive}</span></span>
              <input className="accent-green-900" type="radio" name="payment" value="cod" defaultChecked aria-label={dictionary.checkout.cod} />
            </label>
          </fieldset>
        </form>

        <aside className="h-fit rounded-2xl border border-sand-200 bg-white p-4 lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">{isArabic ? "ملخص الطلب" : "Order Summary"}</h2><span className="text-xs text-muted">{items.length} {isArabic ? "منتجات" : "items"}</span></div>
          {items.length > 0 ? <div role="group" className="mb-3 flex items-center gap-1 border-b border-sand-200 pb-3" aria-label={isArabic ? "المنتجات في الحقيبة" : "Items in bag"}>
            {items.slice(0, 3).map((item) => <div key={`${item.productId}-${item.sizeId ?? item.size ?? ""}`} className="relative h-9 w-9 overflow-hidden rounded-lg bg-sand-100"><Image src={item.image || "/favicon.ico"} alt="" fill unoptimized sizes="36px" className="object-cover" /></div>)}
            {items.length > 3 ? <span className="text-xs text-muted">+{items.length - 3} {isArabic ? "المزيد" : "more"}</span> : null}
          </div> : null}
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between"><dt>{dictionary.cart.subtotal}</dt><dd className="font-semibold"><Price value={totals.subtotal} locale={locale} /></dd></div>
            <div className="flex justify-between"><dt>{dictionary.cart.shipping}</dt><dd className="font-semibold">{totals.shipping === 0 ? (isArabic ? "مجاني" : "Free") : <Price value={totals.shipping} locale={locale} />}</dd></div>
            <div className="flex justify-between text-green-900"><dt>{dictionary.cart.discount}</dt><dd className="font-semibold">-<Price value={totals.discount} locale={locale} /></dd></div>
            <div className="flex justify-between border-t border-sand-200 pt-3 text-base font-bold"><dt>{dictionary.cart.total}</dt><dd className="text-green-900"><Price value={totals.total} locale={locale} /></dd></div>
          </dl>
          <p className="mt-2 text-xs text-muted">{isArabic ? "الضرائب والرسوم محسوبة عند التوصيل" : "Taxes included · Duties calculated at delivery"}</p>
          <Button type="submit" form="checkout-form" className="mt-4 w-full">{dictionary.checkout.place} · <Price value={totals.total} locale={locale} /> <span aria-hidden="true" className="ms-2">→</span></Button>
          <p className="mt-2 text-center text-xs text-muted">{isArabic ? "بالضغط على إتمام الطلب، توافقين على الشروط." : "By placing your order you accept our Terms of Sale and Privacy Policy."}</p>
        </aside>
      </div>
    </div>
  );
}
