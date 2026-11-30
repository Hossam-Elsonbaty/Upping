"use client";

import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import type { Product } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { addItem } from "@/store/cartSlice";
import { toggleWishlist } from "@/store/wishlistSlice";
import { Icon } from "@/components/ui/Icon";
import { Rating } from "@/components/ui/Rating";
import { PriceTag } from "@/components/ui/PriceTag";

export function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const dispatch = useDispatch();
  const wishlist = useSelector((state: RootState) => state.wishlist);
  const saved = wishlist.includes(product.id);
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const sale = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : null;

  return <article className="group min-w-0">
    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-blush">
      <Link href={`/${locale}/product/${product.slug}`} aria-label={name}>
        <Image src={product.images[0]} alt={name} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" />
      </Link>
      <div className="absolute start-3 top-3 flex flex-col items-start gap-1">
        {sale ? <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-white">-{sale}%</span> : null}
        {!sale && product.badges[0] ? <span className="rounded-full bg-blush px-2.5 py-1 text-[10px] font-bold text-primary">{product.badges[0]}</span> : null}
      </div>
      <button type="button" aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} onClick={() => dispatch(toggleWishlist(product.id))} className={`absolute end-3 top-3 grid h-11 w-11 place-items-center rounded-full shadow-sm ${saved ? "bg-primary text-white" : "bg-white/90 text-primary"}`}>
        <Icon name="heart" className="h-5 w-5" fill={saved ? "currentColor" : "none"} />
      </button>
      <button type="button" aria-label={`Add ${name} to bag`} onClick={() => dispatch(addItem({ productId:product.id, slug:product.slug, name, price:product.price, image:product.images[0], quantity:1, size:product.sizes[0] }))} className="absolute bottom-3 end-3 grid h-11 w-11 place-items-center rounded-full bg-primary text-white shadow-lg">
        <Icon name="plus" className="h-5 w-5" />
      </button>
    </div>
    <div className="pt-3">
      <Link href={`/${locale}/product/${product.slug}`} className="block text-sm font-semibold leading-snug text-plum">{name}</Link>
      <Rating value={product.rating} count={product.reviewCount} locale={locale} />
      <div className="mt-2"><PriceTag price={product.price} compareAtPrice={product.compareAtPrice} locale={locale} /></div>
    </div>
  </article>;
}
