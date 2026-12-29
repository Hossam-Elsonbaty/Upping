import type { StoreSchema } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/format";

const statuses: Record<string, [string, string]> = {
  placed: ["Placed", "تم الطلب"], confirmed: ["Confirmed", "تم التأكيد"], processing: ["Processing", "قيد التجهيز"],
  shipped: ["Shipped", "تم الشحن"], delivered: ["Delivered", "تم التسليم"],
  cancelled: ["Cancelled", "أُلغي"], refunded: ["Refunded", "تم رد المبلغ"],
};

export function statusLabel(status: string, locale: Locale) {
  return statuses[status]?.[locale === "ar" ? 1 : 0] ?? status;
}

export function OrderTimeline({ history, locale }: { history: StoreSchema<"OrderHistoryRow">[]; locale: Locale }) {
  return <ol className="space-y-3 border-s border-sand-200 ps-4">
    {history.map((entry, index) => <li key={`${entry.status}-${entry.at}-${index}`} className="relative text-sm">
      <span aria-hidden="true" className="absolute -start-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-green-900" />
      <span className="font-semibold">{statusLabel(entry.status, locale)}</span>
      <time dateTime={entry.at} className="block text-xs text-muted">{formatDate(entry.at, locale)}</time>
    </li>)}
  </ol>;
}
