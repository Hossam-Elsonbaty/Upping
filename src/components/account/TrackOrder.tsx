"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { formText } from "@/components/checkout/address-fields";
import { trackOrder } from "@/lib/api/store";
import { storeErrorMessage } from "@/lib/api/errors";
import type { StoreSchema } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";
import { OrderTimeline, statusLabel } from "./OrderTimeline";

export function TrackOrder({ locale, number }: { locale: Locale; number: string }) {
  const ar = locale === "ar";
  const [result, setResult] = useState<StoreSchema<"GuestTracking">>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  return <div className="container-shell max-w-lg space-y-5 py-8">
    <h1 className="text-2xl font-bold">{ar ? "تتبع الطلب" : "Track order"}</h1>
    <form className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4" onSubmit={async (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      setLoading(true);
      setError("");
      setResult(undefined);
      try { setResult(await trackOrder(formText(data, "order"), formText(data, "phone"))); }
      catch (failure) { setError(storeErrorMessage(failure, locale)); }
      finally { setLoading(false); }
    }}>
      <Input id="tracking-order" name="order" label={ar ? "رقم الطلب" : "Order number"} defaultValue={number} required />
      <Input id="tracking-phone" name="phone" label={ar ? "هاتف الطلب" : "Order phone number"} type="tel" required />
      <Button type="submit" disabled={loading}>{ar ? "عرض الحالة" : "View status"}</Button>
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
    </form>
    {result && <section className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4">
      <h2 className="font-bold"><bdi>{result.orderNumber}</bdi> · {statusLabel(result.status, locale)}</h2>
      <OrderTimeline history={result.history} locale={locale} />
    </section>}
  </div>;
}
