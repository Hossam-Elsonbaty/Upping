import type { Locale } from "@/lib/i18n/config";

export function safeContentLink(target: string, locale: Locale) {
  if (!target || /[\\\u0000-\u0020]/.test(target)) return null;
  if (target.startsWith("/") && !target.startsWith("//")) {
    const path = target.replace(/^\/(ar|en)(?=\/|[?#]|$)/, "");
    return `/${locale}${path}`;
  }
  try {
    const url = new URL(target);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {}
  return null;
}
