import { formatCurrency } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/config";

export function PriceTag({ price, compareAtPrice, locale }: { price: number; compareAtPrice?: number; locale: Locale }) {
  return <div className="flex items-center gap-2">
    <span className="font-bold text-primary">{formatCurrency(price, locale)}</span>
    {compareAtPrice ? <span className="text-xs text-muted line-through">{formatCurrency(compareAtPrice, locale)}</span> : null}
  </div>;
}
