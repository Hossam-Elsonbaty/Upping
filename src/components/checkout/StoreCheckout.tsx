"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useStoreQuote } from "@/components/cart/useStoreQuote";
import { OrderTotals } from "@/components/cart/OrderTotals";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getAddresses, placeOrder } from "@/lib/api/store";
import type { StoreSchema } from "@/lib/api/client";
import { storeErrorMessage } from "@/lib/api/errors";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { RootState } from "@/store";
import { clearCart } from "@/store/cartSlice";
import { rememberReceipt } from "@/lib/receipt";
import { Turnstile, useTurnstile } from "@/components/auth/Turnstile";
import { AddressFields, formText, isEgyptianPhone, readAddress } from "./address-fields";

export function StoreCheckout({ locale, dictionary, config }: { locale: Locale; dictionary: Dictionary; config: StoreSchema<"ConfigRow"> }) {
  const ar = locale === "ar";
  const { request, items, quote, error, loading } = useStoreQuote();
  const { user } = useSelector((state: RootState) => state.auth);
  const challenge = useTurnstile(!user);
  const dispatch = useDispatch();
  const router = useRouter();
  const [submitError, setSubmitError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [pending, setPending] = useState(false);
  const [addresses, setAddresses] = useState<StoreSchema<"AddressView">[]>([]);
  const [addressId, setAddressId] = useState("");
  const [placed, setPlaced] = useState(false);
  const attempt = useRef<{ body: string; key: string } | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    getAddresses().then((rows) => { if (active) setAddresses(rows); }).catch(() => {});
    return () => { active = false; };
  }, [user?.id]);

  if (placed) return null;
  if (!items.length) return <div className="checkout-page container-shell py-20 text-center">
    <h1 className="text-3xl font-bold">{dictionary.cart.empty}</h1>
    <Link href={`/${locale}/shop`} className="mt-5 inline-block text-green-900 underline">{dictionary.nav.shop}</Link>
  </div>;

  const address = addresses.find((row) => row.id === addressId);
  return <div className="checkout-page container-shell max-w-5xl py-7">
    <Link href={`/${locale}/cart`} className="text-sm text-green-900 underline">{dictionary.cart.title}</Link>
    <h1 className="mb-4 mt-2 text-2xl font-bold">{ar ? "التوصيل والدفع" : "Delivery & Payment"}</h1>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form id="checkout-form" className="space-y-4" onSubmit={async (event) => {
        event.preventDefault();
        if (!quote || inFlight.current || !challenge.ready) return;
        const data = new FormData(event.currentTarget);
        const shipping = readAddress(data);
        setPhoneError("");
        setSubmitError("");
        if (!isEgyptianPhone(shipping.phone)) {
          setPhoneError(ar ? "أدخلي رقم هاتف مصري صحيح" : "Enter a valid Egyptian mobile number");
          return;
        }
        const body: StoreSchema<"PlaceOrderInput"> = {
          ...request,
          address: shipping,
          contact: { name: shipping.fullName, email: formText(data, "email"), phone: shipping.phone },
          locale, notes: formText(data, "notes"),
        };
        const fingerprint = JSON.stringify(body);
        if (attempt.current?.body !== fingerprint) attempt.current = { body: fingerprint, key: crypto.randomUUID() };
        inFlight.current = true;
        setPending(true);
        try {
          const order = await placeOrder(body, attempt.current.key, challenge.token);
          rememberReceipt(order.orderNumber, order.contact.email);
          setPlaced(true);
          dispatch(clearCart());
          router.replace(`/${locale}/checkout/confirmation?order=${encodeURIComponent(order.orderNumber)}`);
        } catch (failure) {
          setSubmitError(storeErrorMessage(failure, locale));
        } finally {
          challenge.reset();
          setPending(false);
          inFlight.current = false;
        }
      }}>
        {submitError && <p role="alert" className="rounded-xl bg-error-bg p-3 text-sm text-error">{submitError}</p>}
        <section className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4">
          <h2 className="font-bold">{ar ? "عنوان التوصيل" : "Shipping address"}</h2>
          {!user && <p className="text-sm text-muted">{ar ? "الدفع كزائرة" : "Guest checkout"}</p>}
          <Input id="checkout-email" name="email" type="email" label={dictionary.auth.email} defaultValue={user?.email} autoComplete="email" required />
          {addresses.length > 0 && <label className="grid gap-1 text-sm font-bold">
            {ar ? "العناوين المحفوظة" : "Saved addresses"}
            <select className="min-h-11 rounded-xl border border-border-input px-3" value={addressId} onChange={(event) => setAddressId(event.target.value)}>
              <option value="">{ar ? "عنوان جديد" : "Enter a new address"}</option>
              {addresses.map((row) => <option key={row.id} value={row.id}>{row.label}</option>)}
            </select>
          </label>}
          <AddressFields key={addressId} locale={locale} phoneError={phoneError}
            initial={address ?? { fullName: user?.name, phone: user?.phone }} />
          <Input id="checkout-notes" name="notes" label={ar ? "ملاحظات الطلب" : "Order notes"} />
        </section>
        <section className="space-y-2 rounded-2xl border border-sand-200 bg-white p-4">
          <h2 className="font-bold">{dictionary.checkout.delivery}</h2>
          <p className="text-sm">{dictionary.checkout.standard} · {config.deliveryMinDays}–{config.deliveryMaxDays} {ar ? "أيام" : "days"}</p>
          <h2 className="pt-2 font-bold">{dictionary.checkout.payment}</h2>
          <p className="text-sm">{dictionary.checkout.cod}</p>
        </section>
        <Turnstile action="guest_checkout" locale={locale} challenge={challenge} />
      </form>
      <aside className="h-fit rounded-2xl border border-sand-200 bg-white p-4">
        <h2 className="mb-3 font-bold">{ar ? "ملخص الطلب" : "Order Summary"}</h2>
        {quote?.items.length ? <ul className="mb-3 space-y-1 text-sm text-muted">
          {quote.items.map((line) => <li key={line.variantId}>{line.name[locale]} × {line.quantity}</li>)}
        </ul> : null}
        {loading && <p role="status" className="mb-2 text-sm">{ar ? "جارٍ تحديث المجموع…" : "Updating totals…"}</p>}
        {error != null && <p role="alert" className="mb-2 text-sm text-error">{storeErrorMessage(error, locale)}</p>}
        <OrderTotals quote={quote} locale={locale} dictionary={dictionary} />
        <Button type="submit" form="checkout-form" disabled={!quote || pending || !challenge.ready} className="mt-4 w-full">{dictionary.checkout.place}</Button>
      </aside>
    </div>
  </div>;
}
