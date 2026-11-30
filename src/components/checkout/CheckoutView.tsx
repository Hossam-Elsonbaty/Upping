"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { selectCartTotals } from "@/store/cartSlice";
import { formatCurrency } from "@/lib/i18n/format";
import { isValidPhone } from "@/lib/utils/validators";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function CheckoutView({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const totals = useSelector(selectCartTotals);
  const user = useSelector((state: RootState) => state.auth.user);
  const [placed, setPlaced] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [submitError, setSubmitError] = useState("");

  if (placed) return <div className="container-shell py-20 text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success text-2xl text-white">✓</div><h1 className="mt-6 text-3xl font-bold">{locale === "ar" ? "تم الطلب بنجاح" : "Order placed"}</h1></div>;

  return (
    <div className="container-shell py-8">
      <h1 className="mb-6 text-3xl font-bold">{dictionary.checkout.title}</h1>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form noValidate onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const next: Record<string,string> = {};
          if (String(data.get("name") || "").trim().length < 2) next.name = locale === "ar" ? "أدخلي الاسم الكامل" : "Enter your full name";
          if (!isValidPhone(String(data.get("phone") || ""))) next.phone = locale === "ar" ? "رقم الهاتف غير صحيح" : "Enter a valid phone number";
          if (String(data.get("address") || "").trim().length < 5) next.address = locale === "ar" ? "أدخلي عنواناً صحيحاً" : "Enter a complete address";
          setErrors(next);
          if (Object.keys(next).length) setSubmitError(locale === "ar" ? "يرجى تصحيح الحقول الموضحة" : "Please correct the highlighted fields");
          else { setSubmitError(""); setPlaced(true); }
        }} className="space-y-7" aria-live="polite">
          {submitError ? <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p> : null}
          <section className="rounded-3xl border border-border bg-white p-5">
            <p className="mb-4 text-xs font-bold text-muted">{dictionary.checkout.guest}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="name" name="name" label={dictionary.auth.name} autoComplete="name" defaultValue={user?.name || ""} error={errors.name} />
              <Input id="phone" name="phone" label={dictionary.auth.phone} type="tel" autoComplete="tel" error={errors.phone} />
              <div className="sm:col-span-2"><Input id="address" name="address" label={locale === "ar" ? "العنوان" : "Address"} autoComplete="street-address" error={errors.address} /></div>
            </div>
          </section>
          <fieldset className="rounded-3xl border border-border bg-white p-5"><legend className="px-2 text-lg font-bold">{dictionary.checkout.delivery}</legend><label className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-primary bg-blush-light p-4"><input type="radio" name="delivery" value="standard" defaultChecked /><span className="font-semibold">{dictionary.checkout.standard}</span></label></fieldset>
          <fieldset className="rounded-3xl border border-border bg-white p-5"><legend className="px-2 text-lg font-bold">{dictionary.checkout.payment}</legend><label className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-primary bg-blush-light p-4"><input type="radio" name="payment" value="cod" defaultChecked /><span><span className="block font-semibold">{dictionary.checkout.cod}</span><span className="text-xs text-muted">{dictionary.checkout.payReceive}</span></span></label></fieldset>
          <Button type="submit" className="w-full lg:hidden">{dictionary.checkout.place}</Button>
        </form>
        <aside className="h-fit rounded-3xl border border-border bg-blush-light p-5 lg:sticky lg:top-24">
          <dl className="space-y-3 text-sm"><div className="flex justify-between"><dt>{dictionary.cart.subtotal}</dt><dd>{formatCurrency(totals.subtotal, locale)}</dd></div><div className="flex justify-between"><dt>{dictionary.cart.discount}</dt><dd>-{formatCurrency(totals.discount, locale)}</dd></div><div className="flex justify-between"><dt>{dictionary.cart.shipping}</dt><dd>{formatCurrency(totals.shipping, locale)}</dd></div><div className="flex justify-between border-t border-border pt-4 text-lg font-bold"><dt>{dictionary.cart.total}</dt><dd>{formatCurrency(totals.total, locale)}</dd></div></dl>
          <Button type="button" className="mt-6 hidden w-full lg:inline-flex" onClick={() => document.querySelector<HTMLFormElement>("form")?.requestSubmit()}>{dictionary.checkout.place}</Button>
        </aside>
      </div>
    </div>
  );
}
