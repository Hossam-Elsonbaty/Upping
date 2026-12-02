export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const DEFAULT_LOCALE: Locale = "ar";
export const CURRENCY = "EGP";
export const PRICE_NUMBERING_SYSTEM: Intl.NumberFormatOptions["numberingSystem"] = "latn";
export const FREE_SHIPPING_THRESHOLD = 600;
export const SHIPPING_FEE = 20;
export const WHATSAPP_NUMBER = "201080693891";
export const PRICE_FILTER_MIN = 0;
export const PRICE_FILTER_MAX = 3_000;

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}
