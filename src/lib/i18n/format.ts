import { PRICE_NUMBERING_SYSTEM } from "./config";
import type { Locale } from "./config";
import englishMessages from "@/messages/en.json";
import arabicMessages from "@/messages/ar.json";

export function formatCurrency(value: number, locale: Locale) {
  const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "decimal",
    numberingSystem: PRICE_NUMBERING_SYSTEM,
    maximumFractionDigits: 0,
  }).format(value);
  const label = locale === "ar" ? arabicMessages.currency.label : englishMessages.currency.label;
  return locale === "ar" ? `${number} ${label}` : `${label} ${number}`;
}

export function formatDate(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(typeof value === "string" ? new Date(value) : value);
}
