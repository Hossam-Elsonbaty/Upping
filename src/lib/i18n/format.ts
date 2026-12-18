import { PRICE_NUMBERING_SYSTEM } from "./config";
import type { Locale } from "./config";
import englishMessages from "@/messages/en.json";
import arabicMessages from "@/messages/ar.json";

export function formatCurrency(value: number, locale: Locale) {
  const number = formatAmount(value, locale);
  const label = getCurrencyLabel(locale);
  return locale === "ar" ? `${number} ${label}` : `${label} ${number}`;
}

export function getCurrencyLabel(locale: Locale) {
  return locale === "ar" ? arabicMessages.currency.label : englishMessages.currency.label;
}

export function formatAmount(value: number, locale: Locale) {
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "decimal",
    numberingSystem: PRICE_NUMBERING_SYSTEM,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatDate(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(typeof value === "string" ? new Date(value) : value);
}
