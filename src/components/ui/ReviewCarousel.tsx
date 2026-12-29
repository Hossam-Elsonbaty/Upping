"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Locale } from "@/lib/i18n/config";

export interface ReviewCarouselItem {
  name: string;
  review: string;
  image: string;
  productName?: string;
  verifiedLabel?: string;
  timeLabel?: string;
}

export function ReviewCarousel({
  items,
  locale,
  label,
  cardsPerView,
}: {
  items: ReviewCarouselItem[];
  locale: Locale;
  label: string;
  cardsPerView?: 4;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const isArabic = locale === "ar";

  const scrollToReview = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    if (cards.length === 0) return;
    const safeIndex = (index + cards.length) % cards.length;
    cards[safeIndex]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    setActive(safeIndex);
  };

  const updateActive = () => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    if (cards.length === 0) return;
    const trackBounds = track.getBoundingClientRect();
    const isRtl = window.getComputedStyle(track).direction === "rtl";
    const closest = cards.reduce(
      (result, card, index) => {
        const cardBounds = card.getBoundingClientRect();
        const distance = Math.abs(isRtl ? cardBounds.right - trackBounds.right : cardBounds.left - trackBounds.left);
        return distance < result.distance ? { index, distance } : result;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    );
    setActive(closest.index);
  };

  return (
    <div role="region" aria-label={label} dir={isArabic ? "rtl" : "ltr"}>
      <div
        ref={trackRef}
        onScroll={updateActive}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <article
            key={`${item.name}-${index}`}
            className={`w-[82vw] max-w-[420px] shrink-0 snap-start overflow-hidden rounded-2xl border border-sand-200 bg-white md:w-[calc((100%-24px)/2)] md:max-w-none ${cardsPerView === 4 ? "lg:w-[calc((100%-24px)/3)] xl:w-[calc((100%-36px)/4)]" : "lg:w-[calc((100%-24px)/3)]"}`}
          >
            <div className="grid grid-cols-[112px_1fr] gap-3 p-3 md:grid-cols-[132px_1fr] md:p-4">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-sand-100">
                <Image
                  src={item.image}
                  unoptimized={item.image.startsWith("/api/")}
                  alt={item.productName ? `${item.productName} product used in this review` : `${item.name} reviewed product`}
                  fill
                  sizes="(max-width: 767px) 112px, 132px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="text-sm tracking-[0.12em] text-green-900" aria-label="5 out of 5 stars">★★★★★</div>
                {item.productName ? <p className="mt-1 truncate text-xs font-bold text-green-900">{item.productName}</p> : null}
                <p className="mt-2 line-clamp-4 text-xs leading-5">{item.review}</p>
                {item.timeLabel ? <p className="mt-2 text-[11px] text-muted">{item.timeLabel}</p> : null}
              </div>
            </div>
            <footer className="flex items-center gap-2 border-t border-sand-200 px-3 py-2.5 md:px-4">
              <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand-100 text-xs font-bold text-green-900">{item.name[0]}</span>
              <span className="min-w-0 text-xs font-bold">
                <span className="block truncate">{item.name}</span>
                {item.verifiedLabel && <span className="mt-0.5 block font-normal text-muted">◉ {item.verifiedLabel}</span>}
              </span>
            </footer>
          </article>
        ))}
      </div>
      <div className="mt-1 flex justify-center">
        <div className="flex items-center gap-3">
          <button type="button" aria-label={isArabic ? "المراجعة السابقة" : "Previous review"} onClick={() => scrollToReview(active - 1)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border-input bg-white text-green-900">
            <Icon name="chevron" className={`h-4 w-4 ${isArabic ? "" : "rotate-180"}`} />
          </button>
          <div role="group" className="flex gap-1.5" aria-label={isArabic ? "اختيار مراجعة" : "Choose review"}>
            {items.map((item, index) => (
              <button
                key={`${item.name}-dot-${index}`}
                type="button"
                aria-label={`${isArabic ? "عرض مراجعة" : "Show review"} ${index + 1}`}
                aria-current={active === index ? "true" : undefined}
                onClick={() => scrollToReview(index)}
                className="flex h-7 w-7 items-center justify-center"
              >
                <span aria-hidden="true" className={`block h-1.5 rounded-full transition-all ${active === index ? "w-5 bg-green-900" : "w-1.5 bg-green-900/35"}`} />
              </button>
            ))}
          </div>
          <button type="button" aria-label={isArabic ? "المراجعة التالية" : "Next review"} onClick={() => scrollToReview(active + 1)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border-input bg-white text-green-900">
            <Icon name="chevron" className={`h-4 w-4 ${isArabic ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
