import { Icon } from "./Icon";
import type { Locale } from "@/lib/i18n/config";

interface RatingProps {
  value: number;
  count: number;
  locale: Locale;
  variant?: "default" | "card";
}

export function Rating({ value, count, locale, variant = "default" }: RatingProps) {
  const label = `${value} out of 5, ${count} reviews`;
  if (variant === "card") {
    return (
      <div
        role="img"
        className="flex items-center gap-2 text-xs text-muted"
        aria-label={locale === "ar" ? `${value} من ٥، ${count} تقييم` : label}
      >
        <span className="flex items-center text-gold-600" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="relative h-3 w-3">
              <Icon name="star" className="h-3 w-3" />
              <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${Math.min(1, Math.max(0, value - index)) * 100}%` }}>
                <Icon name="star" className="absolute start-0 h-3 w-3 fill-current" />
              </span>
            </span>
          ))}
        </span>
        <span className="h-4 border-s border-sand-200" aria-hidden="true" />
        <span aria-hidden="true">({count.toLocaleString(locale)})</span>
      </div>
    );
  }

  return <div role="img" className="flex items-center gap-1 text-xs text-muted" aria-label={locale === "ar" ? `${value} من ٥، ${count} تقييم` : label}>
    <Icon name="star" className="h-3.5 w-3.5 fill-current text-gold-600" />
    <span className="font-semibold text-green-900">{value.toFixed(1)}</span>
    <span>({count.toLocaleString(locale)})</span>
  </div>;
}
