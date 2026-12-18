"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { products } from "@/mocks/products";
import type { Locale } from "@/lib/i18n/config";
import { mockMode } from "@/lib/api/client";
import type { Dictionary } from "@/lib/i18n/getDictionary";

const subscribeToOrigin = (callback: () => void) => {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
};
const getBrowserOrigin = () => window.location.origin;
const getServerOrigin = () => "http://localhost:3000";

export function WhatsAppButton({ locale, dictionary, number }: { locale: Locale; dictionary: Dictionary; number: string }) {
  const pathname = usePathname();
  const origin = useSyncExternalStore(subscribeToOrigin, getBrowserOrigin, getServerOrigin);
  const productSlug = pathname.startsWith(`/${locale}/product/`) ? pathname.split("/").at(-1) : undefined;
  const product = mockMode ? products.find((item) => item.slug === productSlug) : undefined;

  if (pathname === `/${locale}/checkout`) return null;

  const message = locale === "ar"
    ? "مرحباً Upping، أحتاج مساعدة بخصوص طلب أو منتج."
    : "Hello Upping, I need help with my order or a product.";
  const productPageUrl = new URL(pathname, origin).toString();
  const productMessage = productSlug
    ? [message, product && (locale === "ar" ? product.name_ar : product.name_en), productPageUrl].filter(Boolean).join("\n")
    : message;
  const href = `https://wa.me/${number}?text=${encodeURIComponent(productMessage)}`;

  return (
    <div role="region" aria-label={dictionary.whatsapp.label} className={`whatsapp-widget ${productSlug ? "product-whatsapp bottom-44 md:bottom-4" : "bottom-20 md:bottom-4"} fixed start-4 z-[60]`}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={dictionary.whatsapp.label}
        className="whatsapp-float grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition-shadow hover:shadow-[0_8px_24px_rgba(0,0,0,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#128C7E]"
      >
        <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true" fill="currentColor">
          <path d="M16.04 3C8.88 3 3.06 8.79 3.06 15.92c0 2.28.6 4.51 1.75 6.49L3 29l6.78-1.77a13.1 13.1 0 0 0 6.25 1.59h.01c7.16 0 12.98-5.8 12.98-12.93A12.84 12.84 0 0 0 25.2 6.7 12.9 12.9 0 0 0 16.04 3Zm0 23.63h-.01a10.9 10.9 0 0 1-5.55-1.51l-.4-.24-4.02 1.05 1.07-3.9-.26-.41a10.68 10.68 0 0 1-1.65-5.7c0-5.96 4.86-10.81 10.83-10.81 2.9 0 5.62 1.13 7.67 3.18a10.72 10.72 0 0 1 3.17 7.65c0 5.96-4.86 10.81-10.84 10.81Zm5.95-8.1c-.33-.16-1.95-.96-2.25-1.07-.3-.11-.52-.16-.74.16-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.16-1.39-.51-2.64-1.62-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.02-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.15 1.12-1.15 2.74 0 1.61 1.18 3.17 1.34 3.39.16.22 2.32 3.54 5.62 4.96.79.34 1.4.54 1.88.69.79.25 1.51.21 2.08.13.63-.1 1.95-.8 2.23-1.56.27-.77.27-1.42.19-1.56-.08-.14-.3-.22-.63-.38Z" />
        </svg>
      </a>
    </div>
  );
}
