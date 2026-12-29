import { Price } from "@/components/ui/Price";
import type { Locale } from "@/lib/i18n/config";

export function PriceTag({ price, compareAtPrice, locale }: { price: number; compareAtPrice?: number; locale: Locale }) {
  const sale = compareAtPrice !== undefined && compareAtPrice > price;
  return <div className="flex items-center gap-2">
    <span className={sale ? "font-bold text-gold-700" : "font-bold text-green-900"}><Price value={price} locale={locale} /></span>
    {sale ? <span className="text-xs text-muted line-through"><Price value={compareAtPrice} locale={locale} /></span> : null}
  </div>;
}
