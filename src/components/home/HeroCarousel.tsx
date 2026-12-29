"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Locale } from "@/lib/i18n/config";

export type HeroSlide = {
  title: string;
  description: string;
  action: string;
  href: string;
  image: StaticImageData;
  alt: string;
  tone: string;
};

export function HeroCarousel({ slides, locale }: { slides: HeroSlide[]; locale: Locale }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const rtl = locale === "ar";

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || interacting || hovered || reducedMotion) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slides.length), index === 0 ? 6000 : 5000);
    return () => window.clearTimeout(timer);
  }, [index, paused, interacting, hovered, reducedMotion, slides.length]);

  const move = (step: number) => setIndex((current) => (current + step + slides.length) % slides.length);
  const controlClass = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/90 text-green-900 shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-900";

  return (
    <section
      data-own-motion
      aria-label={rtl ? "مختارات أوبينغ" : "Featured at Upping"}
      className="relative w-full overflow-hidden bg-sand-100"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
      }}
      onKeyDown={(event) => {
        if (!(event.target instanceof HTMLButtonElement)) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move((event.key === "ArrowRight") !== rtl ? 1 : -1);
      }}
    >
      <h1 className="sr-only">{slides[0].title}</h1>
      <p className="sr-only" aria-live="polite">{interacting ? slides[index].title : ""}</p>
      <div
        className="flex touch-pan-y transition-transform duration-700 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(${index * (rtl ? 100 : -100)}%)` }}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(touch.clientY - start.y)) {
            move((dx < 0) !== rtl ? 1 : -1);
          }
        }}
      >
        {slides.map((slide, slideIndex) => (
          <div key={slide.href} inert={slideIndex !== index} aria-hidden={slideIndex !== index || undefined} className={`grid w-full min-w-0 shrink-0 content-center overflow-hidden px-8 pb-20 pt-8 md:min-h-[clamp(440px,52vw,660px)] md:grid-cols-2 md:items-center md:px-[8%] md:py-16 ${slide.tone}`}>
            <div className="relative z-10 mx-auto max-w-xl text-center md:mx-0 md:text-start">
              {slideIndex === 0 ? <p aria-hidden="true" className="display-heading text-4xl font-bold leading-tight text-green-900 md:text-5xl xl:text-6xl">{slide.title}</p> :
                <h2 className="text-4xl font-bold leading-tight text-green-900 md:text-5xl xl:text-6xl">{slide.title}</h2>}
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-2 md:text-lg">{slide.description}</p>
              <Link href={slide.href} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-green-900 px-6 py-2 text-sm font-bold text-sand-100 hover:bg-green-800">
                {slide.action}
              </Link>
            </div>
            <div className="relative row-start-1 mx-auto mb-2 h-[clamp(200px,63vw,330px)] w-full max-w-xl mix-blend-multiply md:col-start-2 md:mb-0 md:h-[clamp(330px,42vw,540px)]">
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                sizes="(max-width: 767px) calc(100vw - 64px), (max-width: 1371px) 42vw, 576px"
                loading={slideIndex === 0 ? "eager" : "lazy"}
                fetchPriority={slideIndex === 0 ? "high" : undefined}
                className={`object-contain ${slideIndex === index ? "home-hero-settle" : ""}`}
                style={{ animationPlayState: paused ? "paused" : undefined }}
              />
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => move(-1)} aria-label={rtl ? "الشريحة السابقة" : "Previous slide"} className={`${controlClass} absolute start-2 top-[29%] -translate-y-1/2 md:start-4 md:top-1/2`}>
        <Icon name="chevron" className={`h-4 w-4 ${rtl ? "" : "rotate-180"}`} />
      </button>
      <button type="button" onClick={() => move(1)} aria-label={rtl ? "الشريحة التالية" : "Next slide"} className={`${controlClass} absolute end-2 top-[29%] -translate-y-1/2 md:end-4 md:top-1/2`}>
        <Icon name="chevron" className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
      </button>
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-white/90 px-2 shadow-sm">
        {slides.map((slide, slideIndex) => (
          <button key={slide.href} type="button" aria-label={rtl ? `عرض الشريحة ${slideIndex + 1}` : `Go to slide ${slideIndex + 1}`} aria-current={slideIndex === index ? "true" : undefined} onClick={() => setIndex(slideIndex)} className="grid h-11 w-10 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-green-900">
            <span className={`h-2 rounded-full ${slideIndex === index ? "w-5 bg-green-900" : "w-2 bg-muted"}`} />
          </button>
        ))}
        {!reducedMotion && <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? (rtl ? "تشغيل العرض" : "Play slideshow") : (rtl ? "إيقاف العرض مؤقتاً" : "Pause slideshow")} className="grid h-11 w-10 place-items-center rounded-full text-sm font-bold text-green-900 focus-visible:outline-2 focus-visible:outline-green-900">
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
        </button>}
      </div>
    </section>
  );
}
