import { formatCurrency } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/config";

export function Price({ value, locale, className }: { value: number; locale: Locale; className?: string }) {
  return <bdi dir="auto" className={className}>{formatCurrency(value, locale)}</bdi>;
}
