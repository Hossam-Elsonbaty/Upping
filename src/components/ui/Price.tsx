import { formatAmount, formatCurrency, getCurrencyLabel } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/config";

interface PriceProps {
  value: number;
  locale: Locale;
  className?: string;
  variant?: "standard" | "card" | "small";
}

export function Price({ value, locale, className, variant = "standard" }: PriceProps) {
  if (variant === "standard") {
    return <bdi dir="auto" className={className}>{formatCurrency(value, locale)}</bdi>;
  }

  const numberClass = variant === "card" ? "text-lg font-bold sm:text-xl" : "text-[10px] font-medium";
  const currencyClass = "text-[10px] font-medium";
  const number = formatAmount(value, locale);
  const currency = getCurrencyLabel(locale);

  return (
    <span className={`inline-flex items-baseline gap-1 ${className ?? ""}`} dir="ltr">
      <bdi dir="auto" className="sr-only">{formatCurrency(value, locale)}</bdi>
      {locale === "ar" ? (
        <>
          <bdi dir="auto" aria-hidden="true" className={numberClass}>{number}</bdi>
          <bdi dir="auto" aria-hidden="true" className={currencyClass}>{currency}</bdi>
        </>
      ) : (
        <>
          <bdi dir="auto" aria-hidden="true" className={currencyClass}>{currency}</bdi>
          <bdi dir="auto" aria-hidden="true" className={numberClass}>{number}</bdi>
        </>
      )}
    </span>
  );
}
