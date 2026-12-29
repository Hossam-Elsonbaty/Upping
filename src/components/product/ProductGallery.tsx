"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [selected, setSelected] = useState(0);
  const gallery = images.slice(0, 4);

  return (
    <section aria-label={`${name} image gallery`} className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-[22px] bg-white">
        {gallery[selected] && <Image unoptimized={gallery[selected].startsWith("/api/")} src={gallery[selected]} alt={gallery.length === 1 ? name : `${name}, image ${selected + 1} of ${gallery.length}`} fill loading="eager" fetchPriority="high" sizes="(max-width: 768px) 100vw, 50vw" data-image-settle className="object-contain" />}
        {gallery.length > 1 && <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-white/80" aria-label={`Image ${selected + 1} of ${gallery.length}`}>
          {gallery.map((image, index) => <button key={`${image}-${index}`} type="button" aria-label={`Show image ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)} className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
            <span aria-hidden="true" className={`h-1.5 rounded-full transition-all ${selected === index ? "w-5 bg-green-900" : "w-1.5 bg-green-900/40"}`} />
          </button>)}
        </div>}
      </div>
      {gallery.length > 1 && <div className="mt-2 grid grid-cols-4 gap-2">
        {gallery.map((image, index) => <button key={`${image}-thumbnail-${index}`} type="button" aria-label={`Show image ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)} className={`relative aspect-square overflow-hidden rounded-xl bg-sand-100 ${selected === index ? "border-2 border-green-900 p-0.5" : "border border-sand-200"}`}>
          <Image src={image} alt="" fill loading="eager" unoptimized sizes="(max-width: 768px) 22vw, 100px" className="rounded-[9px] object-cover" />
        </button>)}
      </div>}
    </section>
  );
}
