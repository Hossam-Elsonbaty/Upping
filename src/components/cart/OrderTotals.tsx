import { Price } from "@/components/ui/Price";
import type { StoreSchema } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function OrderTotals({ quote, locale, dictionary }: { quote?: StoreSchema<"CheckoutQuote">; locale: Locale; dictionary: Dictionary }) {
  return <dl className="space-y-3 text-sm">
    {[
      [dictionary.cart.subtotal, quote?.subtotal],
      [dictionary.cart.shipping, quote?.shipping],
      [dictionary.cart.discount, quote?.discount],
      [dictionary.cart.total, quote?.total],
    ].map(([label, amount], index) => <div key={label} className={`flex justify-between gap-2 ${index === 3 ? "border-t border-sand-200 pt-3 text-base font-bold" : ""}`}>
      <dt>{label}</dt>
      <dd>{typeof amount === "number" ? <>{index === 2 && amount > 0 && "−"}<Price value={amount} locale={locale} /></> : "—"}</dd>
    </div>)}
    {quote && quote.vatAmount > 0 && <div className="flex justify-between gap-2 text-xs text-muted">
      <dt>{locale === "ar" ? "تشمل ضريبة القيمة المضافة" : "Includes VAT"}</dt><dd><Price value={quote.vatAmount} locale={locale} /></dd>
    </div>}
  </dl>;
}
