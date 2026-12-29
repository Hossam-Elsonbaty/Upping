"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { Product } from "@/types/product";
import { getDefaultSize } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { RootState } from "@/store";
import { mockMode } from "@/lib/api/client";
import { setWishlistItem } from "@/lib/api/store";
import { addItem } from "@/store/cartSlice";
import { useToast } from "@/components/ui/ToastViewport";
import { toggleWishlist } from "@/store/wishlistSlice";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { formatCurrency } from "@/lib/i18n/format";

interface ProductCardActionsProps {
  product: Product;
  name: string;
  locale: Locale;
  dictionary: Dictionary;
}

function interpolate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

export function ProductCardActions({ product, name, locale, dictionary }: ProductCardActionsProps) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const user = useSelector((state: RootState) => state.auth.user);
  const [wishlistPending, setWishlistPending] = useState(false);
  const [wishlistError, setWishlistError] = useState(false);
  const saved = useSelector((state: RootState) => state.wishlist.includes(product.id));
  const [selectedSizeId, setSelectedSizeId] = useState(() => getDefaultSize(product)?.id ?? "");
  const [justAdded, setJustAdded] = useState(false);
  const [heartPopped, setHeartPopped] = useState(false);
  const addTimer = useRef<number | null>(null);
  const heartTimer = useRef<number | null>(null);
  const groupId = useId();
  const selectedSize = product.sizes.find((size) => size.id === selectedSizeId);
  const price = selectedSize?.price ?? product.price;
  const compareAtPrice = selectedSize ? selectedSize.compareAtPrice : product.compareAtPrice;
  const sale = !mockMode ? (selectedSize?.discountPercent ?? product.discountPercent) : compareAtPrice && compareAtPrice > price
    ? Math.round((1 - price / compareAtPrice) * 100)
    : null;
  const inStock = product.inStock && (selectedSize?.inStock ?? true);

  useEffect(() => () => {
    if (addTimer.current !== null) window.clearTimeout(addTimer.current);
    if (heartTimer.current !== null) window.clearTimeout(heartTimer.current);
  }, []);

  const addToBag = () => {
    if (!inStock) return;
    dispatch(addItem({
      productId: product.id,
      ...(mockMode ? {
      slug: product.slug,
      name,
      price,
      image: product.images[0],
      size: selectedSize ? (locale === "ar" ? selectedSize.label_ar : selectedSize.label_en) : undefined,
      sizeId: selectedSize?.id,
      } : { variantId: selectedSize?.id }),
      quantity: 1,
    }));
    showToast("bag-added");
    setJustAdded(true);
    if (addTimer.current !== null) window.clearTimeout(addTimer.current);
    addTimer.current = window.setTimeout(() => setJustAdded(false), 900);
  };

  const toggleSaved = async () => {
    setWishlistError(false);
    if (!mockMode && user) {
      setWishlistPending(true);
      try { await setWishlistItem(product.id, !saved); }
      catch { setWishlistError(true); return; }
      finally { setWishlistPending(false); }
    }
    dispatch(toggleWishlist(product.id));
    showToast(saved ? "wishlist-removed" : "wishlist-added");
    if (!saved) {
      setHeartPopped(true);
      if (heartTimer.current !== null) window.clearTimeout(heartTimer.current);
      heartTimer.current = window.setTimeout(() => setHeartPopped(false), 500);
    }
  };

  const priceLabel = formatCurrency(price, locale);
  const addLabel = selectedSize
    ? interpolate(dictionary.product.addVariantToBag, {
        name,
        size: locale === "ar" ? selectedSize.label_ar : selectedSize.label_en,
        price: priceLabel,
      })
    : interpolate(dictionary.product.addProductToBag, { name, price: priceLabel });
  const defaultSize = getDefaultSize(product);
  const visibleSizes = product.sizes.slice(0, 3);
  if (defaultSize && !visibleSizes.includes(defaultSize)) visibleSizes[2] = defaultSize;

  return (
    <>
      {sale ? (
        <span className="absolute start-3 top-3 z-10 rounded-full bg-gold-500 px-2.5 py-1 text-[10px] font-bold text-green-900">
          <bdi dir="ltr">-{sale}%</bdi>
        </span>
      ) : null}
      <button
        type="button"
        aria-label={saved ? dictionary.product.removeWishlist : dictionary.product.addWishlist}
        onClick={toggleSaved}
        disabled={wishlistPending}
        className={`absolute end-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full shadow-sm transition ${saved ? "bg-green-900 text-sand-100" : "bg-white/95 text-green-900 hover:bg-white"}`}
      >
        <Icon name="heart" className={`h-4 w-4 ${heartPopped ? "heart-pop" : ""}`} fill={saved ? "currentColor" : "none"} />
      </button>
      <div className="mt-auto px-3 pb-3 sm:px-4 sm:pb-4">
        {wishlistError && <p role="alert" className="text-xs text-error">{locale === "ar" ? "تعذر تحديث المفضلة" : "Could not update wishlist"}</p>}
        {product.sizes.length > 0 && <div className="flex min-h-11 items-center border-t border-sand-200 py-2">
          {product.sizes.length > 1 ? (
            <fieldset className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <legend className="sr-only">{`${dictionary.product.size}: ${name}`}</legend>
              <span className="hidden shrink-0 text-[10px] text-muted sm:inline">{dictionary.product.size}</span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                {visibleSizes.map((size) => {
                  const id = `${groupId}-${size.id}`;
                  const selected = selectedSizeId === size.id;
                  return (
                    <label key={size.id} htmlFor={id} className="relative inline-flex min-h-8 max-w-full cursor-pointer items-center">
                      <input
                        id={id}
                        type="radio"
                        name={`${groupId}-size`}
                        value={size.id}
                        aria-label={dictionary.product.selectSize.replace("{size}", locale === "ar" ? size.label_ar : size.label_en)}
                        checked={selected}
                        onChange={() => setSelectedSizeId(size.id)}
                        className="peer sr-only"
                      />
                      <span className={`inline-flex min-h-8 max-w-full items-center rounded-full border px-2 text-[10px] leading-tight transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green-900 sm:px-2.5 sm:text-xs ${selected ? "border-green-900 bg-green-100 text-green-900" : "border-border-input bg-white text-green-900 hover:border-green-900"}`}>
                        {locale === "ar" ? size.label_ar : size.label_en}
                      </span>
                    </label>
                  );
                })}
                {product.sizes.length > 3 ? (
                  <Link
                    href={`/${locale}/product/${product.slug}`}
                    aria-label={interpolate(dictionary.product.moreSizesLabel, {
                      count: String(product.sizes.length - 3),
                      name,
                    })}
                    className="inline-flex min-h-8 shrink-0 items-center rounded-full border border-border-input bg-white px-2 text-[10px] font-semibold text-green-900 hover:border-green-900 sm:text-xs"
                  >
                    +{product.sizes.length - 3}
                  </Link>
                ) : null}
              </div>
            </fieldset>
          ) : product.sizes.length === 1 ? (
            <span className="text-[10px] text-muted sm:text-xs">
              {locale === "ar" ? product.sizes[0].label_ar : product.sizes[0].label_en}
            </span>
          ) : null}
        </div>}
        {!inStock ? <p className="mb-2 text-xs font-semibold text-muted">{dictionary.product.outOfStock}</p> : null}
        <div className="flex items-end justify-between gap-2 border-t border-sand-200 pt-3">
          <div className="flex min-h-11 min-w-0 items-center">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <Price value={price} locale={locale} variant="card" className={sale ? "text-gold-700" : "text-green-900"} />
              {compareAtPrice && compareAtPrice > price ? (
                <Price value={compareAtPrice} locale={locale} variant="small" className="text-muted line-through" />
              ) : null}
            </div>
          </div>
          <button
            type="button"
            aria-label={addLabel}
            onClick={addToBag}
            disabled={!inStock}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-green-900 text-sand-100 shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50 ${justAdded ? "plus-confirmed" : ""}`}
          >
            <Icon name="bag" className={`h-5 w-5 ${justAdded ? "cart-icon-bump" : ""}`} />
          </button>
        </div>
      </div>
    </>
  );
}
