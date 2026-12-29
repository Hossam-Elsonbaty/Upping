import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { Rating } from "@/components/ui/Rating";
import { ProductCardActions } from "./ProductCardActions";

interface ProductCardProps {
  product: Product;
  locale: Locale;
  dictionary: Dictionary;
  priority?: boolean;
  prefetch?: boolean;
  width?: "grid" | "scroller";
}

export function ProductCard({ product, locale, dictionary, priority = false, prefetch, width = "grid" }: ProductCardProps) {
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const tagline = locale === "ar" ? product.tagline_ar : product.tagline_en;
  const sizes = width === "scroller"
    ? "(max-width: 390px) 82vw, (max-width: 1023px) 320px, (max-width: 1279px) 33vw, 25vw"
    : "(max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw";

  return (
    <article className={`product-card group relative flex min-w-0 self-stretch flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-sm ${width === "scroller" ? "w-[min(82vw,320px)] shrink-0 snap-start lg:w-full lg:shrink" : "w-full"}`}>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-white">
        <Link prefetch={prefetch} href={`/${locale}/product/${product.slug}`} aria-label={name} className="absolute inset-0">
          {product.images[0] && <Image
            src={product.images[0]}
            alt={name}
            unoptimized={product.images[0].startsWith("/api/")}
            fill
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            sizes={sizes}
            data-image-settle
            className="product-card-image"
          />}
        </Link>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {tagline ? <p className="mb-1 truncate text-[10px] font-semibold text-green-900">{tagline}</p> : null}
        <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-green-900">
          <Link prefetch={prefetch} href={`/${locale}/product/${product.slug}`} className="hover:text-green-900">{name}</Link>
        </h3>
        <div className="mt-2">
          <Rating value={product.rating} count={product.reviewCount} locale={locale} variant="card" />
        </div>
      </div>
      <ProductCardActions product={product} name={name} locale={locale} dictionary={dictionary} />
    </article>
  );
}
