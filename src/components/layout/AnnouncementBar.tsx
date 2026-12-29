"use client";

import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { StoreSchema } from "@/lib/api/client";
import { safeContentLink } from "@/lib/api/content-links";
import type { Locale } from "@/lib/i18n/config";

export function AnnouncementBar({ items, locale }: { items: StoreSchema<"StoreAnnouncement">[]; locale: Locale }) {
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (items.length < 2 || focused) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function update() {
      window.clearInterval(timer);
      if (!preference.matches && !document.hidden) {
        timer = window.setInterval(() => setIndex((value) => (value + 1) % items.length), 5000);
      }
    }
    update();
    document.addEventListener("visibilitychange", update);
    preference.addEventListener("change", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      preference.removeEventListener("change", update);
    };
  }, [items.length, focused]);

  if (!items.length) return null;
  return <div role="region" aria-label={locale === "ar" ? "الإعلانات" : "Announcements"} className="dark-surface grid bg-green-900 px-4 text-center text-xs text-sand-100"
    onFocusCapture={() => setFocused(true)} onBlurCapture={() => setFocused(false)}>
    {items.map((item, position) => {
      const active = position === index % items.length;
      const href = safeContentLink(item.link, locale);
      return <div key={item.id} aria-hidden={!active} inert={!active}
        className={`col-start-1 row-start-1 flex items-center justify-center gap-4 py-3 transition-opacity duration-300 motion-reduce:transition-none ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <span aria-hidden="true" className="shrink-0"><Logo variant="beige" /></span>
        {href ? <Link className="underline" href={href}>{item.text[locale]}</Link> : item.text[locale]}
      </div>;
    })}
  </div>;
}
