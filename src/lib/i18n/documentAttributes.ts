import type { Locale } from "./config";

export function getLocaleDocumentAttributes(locale: Locale) {
  return { lang: locale, dir: locale === "ar" ? "rtl" : "ltr" } as const;
}
