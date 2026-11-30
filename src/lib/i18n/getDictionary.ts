import type { Locale } from "./config";

const dictionaries = {
  ar: () => import("../../messages/ar.json").then((module) => module.default),
  en: () => import("../../messages/en.json").then((module) => module.default),
};

export function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}

export type Dictionary = Record<string, Record<string, string>>;
