"use client";

import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { Product } from "@/types/product";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";
import { addItem } from "@/store/cartSlice";
import { addToast } from "@/store/toastSlice";
import { toggleWishlist } from "@/store/wishlistSlice";
import { Icon } from "@/components/ui/Icon";

export function ProductCardActions({ product, name, locale }: { product: Product; name: string; locale: Locale }) {
  const dispatch = useDispatch();
  const saved = useSelector((state: RootState) => state.wishlist.includes(product.id));
  const [justAdded, setJustAdded] = useState(false);
  const [heartPopped, setHeartPopped] = useState(false);
  const addTimer = useRef<number | null>(null);
  const heartTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (addTimer.current !== null) window.clearTimeout(addTimer.current);
    if (heartTimer.current !== null) window.clearTimeout(heartTimer.current);
  }, []);

  const showFeedback = (kind: "bag-added" | "wishlist-added" | "wishlist-removed") => {
    dispatch(addToast({ id: `${Date.now()}-${Math.random()}`, kind }));
  };

  const addToBag = () => {
    dispatch(addItem({ productId:product.id, slug:product.slug, name, price:product.price, image:product.images[0], quantity:1, size:product.sizes[0] }));
    showFeedback("bag-added");
    setJustAdded(true);
    if (addTimer.current !== null) window.clearTimeout(addTimer.current);
    addTimer.current = window.setTimeout(() => setJustAdded(false), 900);
  };

  const toggleSaved = () => {
    dispatch(toggleWishlist(product.id));
    showFeedback(saved ? "wishlist-removed" : "wishlist-added");
    if (!saved) {
      setHeartPopped(true);
      if (heartTimer.current !== null) window.clearTimeout(heartTimer.current);
      heartTimer.current = window.setTimeout(() => setHeartPopped(false), 500);
    }
  };

  return (
    <>
      <button type="button" aria-label={saved ? (locale === "ar" ? "إزالة من المفضلة" : "Remove from wishlist") : (locale === "ar" ? "إضافة إلى المفضلة" : "Add to wishlist")} onClick={toggleSaved} className={`absolute end-2 top-2 grid h-8 w-8 place-items-center rounded-full shadow-sm ${saved ? "bg-primary text-white" : "bg-white/90 text-primary"}`}>
        <Icon name="heart" className={`h-4 w-4 ${heartPopped ? "heart-pop" : ""}`} fill={saved ? "currentColor" : "none"} />
      </button>
      <button type="button" aria-label={locale === "ar" ? `أضيفي ${name} إلى الحقيبة` : `Add ${name} to bag`} onClick={addToBag} className={`absolute bottom-2 end-2 grid h-8 w-8 place-items-center rounded-full bg-primary text-white shadow-lg ${justAdded ? "plus-confirmed" : ""}`}>
        {justAdded ? <span aria-hidden="true">✓</span> : <Icon name="plus" className="h-4 w-4" />}
      </button>
    </>
  );
}
