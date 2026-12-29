"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { StoreSchema } from "@/lib/api/client";
import { safeContentLink } from "@/lib/api/content-links";
import { Icon } from "@/components/ui/Icon";

function bannerHref(banner: StoreSchema<"StoreBanner">, locale: Locale) {
  const target = encodeURIComponent(banner.linkTarget);
  switch (banner.linkType) {
    case "product": return `/${locale}/product/${target}`;
    case "category": return `/${locale}/shop?category=${target}`;
    case "offers":
    case "best-sellers": return `/${locale}/${banner.linkType}`;
    default: return safeContentLink(banner.linkTarget, locale);
  }
}

export function BannerCarousel({ banners, locale }: { banners: StoreSchema<"StoreBanner">[]; locale: Locale }) {
  const track = useRef<HTMLDivElement>(null);
  const animation = useRef<number>(0);
  const pending = useRef(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touch, setTouch] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const rtl = locale === "ar";
  const length = banners.length;
  const autoplay = length > 1 && !(paused || hover || focus || touch || hidden || reducedMotion);
  const label = (position: number) => rtl
    ? `الشريحة ${position + 1} من ${length}`
    : `Slide ${position + 1} of ${length}`;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReducedMotion(preference.matches);
    const onVisibility = () => setHidden(document.hidden);
    onMotion();
    onVisibility();
    preference.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      preference.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(animation.current);
    };
  }, []);

  function go(position: number) {
    const element = track.current;
    if (!element) return;
    const next = (position + length) % length;
    const end = next * element.clientWidth * (rtl ? -1 : 1);
    const from = element.scrollLeft;
    cancelAnimationFrame(animation.current);
    setIndex(next);
    if (reducedMotion) {
      element.style.scrollSnapType = "";
      pending.current = false;
      element.scrollLeft = end;
      return;
    }
    pending.current = true;
    element.style.scrollSnapType = "none";
    const start = performance.now();
    function frame(now: number) {
      const progress = Math.min(1, (now - start) / 500);
      element!.scrollLeft = from + (end - from) * (1 - (1 - progress) ** 3);
      if (progress < 1) animation.current = requestAnimationFrame(frame);
      else {
        element!.style.scrollSnapType = "";
        pending.current = false;
      }
    }
    animation.current = requestAnimationFrame(frame);
  }

  useEffect(() => {
    if (!autoplay) return;
    const timeout = window.setTimeout(() => go(index + 1), 6000);
    return () => window.clearTimeout(timeout);
    // The displayed slide and autoplay state define when the timer restarts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, index, length, rtl]);

  if (!length) return null;

  const arrow = "absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-green-900 shadow-sm";
  return (
    <section aria-roledescription={rtl ? "عرض شرائح" : "carousel"}
      aria-label={rtl ? "مختارات أوبينغ" : "Featured at Upping"} data-own-motion
      className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false); }}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight"].includes(event.key) || length < 2) return;
        event.preventDefault();
        go(index + ((event.key === "ArrowRight") !== rtl ? 1 : -1));
      }}>
      <h1 className="sr-only">{banners[0].title[locale] || "Upping"}</h1>
      <p aria-live={autoplay ? "off" : "polite"} aria-atomic="true" className="sr-only">{label(index)}</p>
      <div ref={track} dir={rtl ? "rtl" : "ltr"}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
        onTouchStart={() => {
          setTouch(true);
          cancelAnimationFrame(animation.current);
          pending.current = false;
          if (track.current) track.current.style.scrollSnapType = "";
        }}
        onTouchEnd={() => setTouch(false)} onTouchCancel={() => setTouch(false)}
        onScroll={(event) => {
          if (pending.current) return;
          const element = event.currentTarget;
          setIndex(Math.min(length - 1, Math.round(Math.abs(element.scrollLeft) / element.clientWidth)));
        }}>
        {banners.map((banner, position) => {
          const href = bannerHref(banner, locale);
          const overlay = banner.title[locale] && banner.subtitle[locale] && banner.ctaLabel[locale] && href;
          const picture = <picture className="absolute inset-0 block">
            <source media="(max-width: 767px)" srcSet={banner.imageMobileUrl || banner.imageDesktopUrl} />
            <img src={banner.imageDesktopUrl || banner.imageMobileUrl} alt={banner.alt[locale] || ""}
              loading={position === 0 ? "eager" : "lazy"} fetchPriority={position === 0 ? "high" : "auto"}
              className="h-full w-full object-cover" />
          </picture>;
          return (
            <div key={banner.id} role="group" aria-roledescription={rtl ? "شريحة" : "slide"} aria-label={label(position)}
              inert={position !== index} aria-hidden={position !== index || undefined}
              className="relative aspect-[4/5] w-full shrink-0 snap-start overflow-hidden bg-sand-100 md:aspect-[16/7]">
              {overlay ? <>
                {picture}
                <div className="absolute inset-0 flex flex-col items-start justify-end dark-surface bg-gradient-to-t from-green-900/95 via-green-900/80 to-green-900/65 px-[14%] pb-20 text-sand-100 md:justify-center md:bg-gradient-to-r md:pb-0 rtl:md:bg-gradient-to-l">
                  <h2 className="max-w-xl text-2xl font-bold md:text-5xl">{banner.title[locale]}</h2>
                  <p className="mt-2 max-w-lg text-sm md:text-lg">{banner.subtitle[locale]}</p>
                  <Link prefetch={false} href={href} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-gold-500 px-5 py-2 text-sm font-bold text-green-900 hover:bg-gold-300">{banner.ctaLabel[locale]}</Link>
                </div>
              </> : href ? <Link prefetch={false} href={href} aria-label={banner.alt[locale] || banner.title[locale] || (rtl ? "عرض المجموعة" : "View collection")} className="absolute inset-0">{picture}</Link> : picture}
            </div>
          );
        })}
      </div>
      {length > 1 && <>
        <button type="button" onClick={() => go(index - 1)} aria-label={rtl ? "الشريحة السابقة" : "Previous slide"} className={`${arrow} start-2 md:start-5`}>
          <Icon name="chevron" className={`h-4 w-4 ${rtl ? "" : "rotate-180"}`} />
        </button>
        <button type="button" onClick={() => go(index + 1)} aria-label={rtl ? "الشريحة التالية" : "Next slide"} className={`${arrow} end-2 md:end-5`}>
          <Icon name="chevron" className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
        </button>
        <div className="absolute bottom-4 left-1/2 flex max-w-[80vw] -translate-x-1/2 items-center overflow-x-auto rounded-full bg-white px-1 shadow-sm">
          {banners.map((banner, position) => <button type="button" key={banner.id}
            onClick={() => go(position)} aria-label={rtl ? `عرض الشريحة ${position + 1}` : `Go to slide ${position + 1}`}
            aria-current={index === position || undefined} className="grid h-11 w-8 shrink-0 place-items-center">
            <span aria-hidden="true" className={`h-2 rounded-full ${index === position ? "w-5 bg-green-900" : "w-2 bg-muted"}`} />
          </button>)}
          {!reducedMotion && <button type="button" onClick={() => setPaused(!paused)}
            aria-label={paused ? (rtl ? "تشغيل العرض" : "Play slideshow") : (rtl ? "إيقاف العرض مؤقتاً" : "Pause slideshow")}
            className="h-11 w-10 shrink-0 font-bold text-green-900">{paused ? "▶" : "Ⅱ"}</button>}
        </div>
      </>}
    </section>
  );
}
