import { CURRENCY, PRICE_NUMBERING_SYSTEM } from "./config";
import type { Locale } from "./config";

export function formatCurrency(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: CURRENCY,
    currencyDisplay: "code",
    numberingSystem: PRICE_NUMBERING_SYSTEM,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(typeof value === "string" ? new Date(value) : value);
}
