import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import { Rating } from "@/components/ui/Rating";
import { PriceTag } from "@/components/ui/PriceTag";
import { ProductCardActions } from "./ProductCardActions";

export function ProductCard({ product, locale, priority = false, compact = false }: { product: Product; locale: Locale; priority?: boolean; compact?: boolean }) {
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const sale = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : null;

  return <article className="group min-w-0">
    <div className={`relative overflow-hidden rounded-2xl bg-blush ${compact ? "aspect-[1.08/1]" : "aspect-[0.9/1]"}`}>
      <Link href={`/${locale}/product/${product.slug}`} aria-label={name} className="absolute inset-0">
        <Image src={product.images[0]} alt={name} fill priority={priority} fetchPriority={priority ? "high" : "auto"} sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" />
      </Link>
      <div className="absolute start-2 top-2 flex flex-col items-start gap-1">
        {sale ? <span className="rounded-full bg-primary px-2 py-1 text-[9px] font-bold text-white">-{sale}%</span> : null}
        {!sale && product.badges[0] ? <span className="rounded-full bg-blush px-2 py-1 text-[9px] font-bold text-primary">{product.badges[0]}</span> : null}
      </div>
      <ProductCardActions product={product} name={name} />
    </div>
    <div className={`${compact ? "pt-2" : "pt-2.5"}`}>
      <Link href={`/${locale}/product/${product.slug}`} className="block text-xs font-semibold leading-snug text-plum">{name}</Link>
      <Rating value={product.rating} count={product.reviewCount} locale={locale} />
      <div className="mt-1 text-xs"><PriceTag price={product.price} compareAtPrice={product.compareAtPrice} locale={locale} /></div>
    </div>
  </article>;
}
