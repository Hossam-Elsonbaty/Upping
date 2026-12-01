import { Price } from "@/components/ui/Price";
import type { Locale } from "@/lib/i18n/config";

export function PriceTag({ price, compareAtPrice, locale }: { price: number; compareAtPrice?: number; locale: Locale }) {
  return <div className="flex items-center gap-2">
    <span className="font-bold text-primary"><Price value={price} locale={locale} /></span>
    {compareAtPrice ? <span className="text-xs text-muted line-through"><Price value={compareAtPrice} locale={locale} /></span> : null}
  </div>;
}
