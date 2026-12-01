import type { Locale } from "./config";

export function localeAlternates(locale: Locale, pathname: string) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const route = pathname ? `/${pathname.replace(/^\/+/, "")}` : "";
  return {
    canonical: `${base}/${locale}${route}`,
    languages: {
      ar: `${base}/ar${route}`,
      en: `${base}/en${route}`,
      "x-default": `${base}/ar${route}`,
    },
  };
}
