"use client";

import { useDispatch, useSelector } from "react-redux";
import type { Product } from "@/types/product";
import type { RootState } from "@/store";
import { addItem } from "@/store/cartSlice";
import { toggleWishlist } from "@/store/wishlistSlice";
import { Icon } from "@/components/ui/Icon";

export function ProductCardActions({ product, name }: { product: Product; name: string }) {
  const dispatch = useDispatch();
  const saved = useSelector((state: RootState) => state.wishlist.includes(product.id));

  return (
    <>
      <button type="button" aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} onClick={() => dispatch(toggleWishlist(product.id))} className={`absolute end-2 top-2 grid h-8 w-8 place-items-center rounded-full shadow-sm ${saved ? "bg-primary text-white" : "bg-white/90 text-primary"}`}>
        <Icon name="heart" className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
      </button>
      <button type="button" aria-label={`Add ${name} to bag`} onClick={() => dispatch(addItem({ productId:product.id, slug:product.slug, name, price:product.price, image:product.images[0], quantity:1, size:product.sizes[0] }))} className="absolute bottom-2 end-2 grid h-8 w-8 place-items-center rounded-full bg-primary text-white shadow-lg">
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </>
  );
}
