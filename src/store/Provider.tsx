"use client";

import { Provider } from "react-redux";
import { useEffect, useState } from "react";
import { makeStore, AppStore, RootState } from "./index";
import { hydrateCart } from "./cartSlice";
import { hydrateWishlist } from "./wishlistSlice";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    try {
      const cart = JSON.parse(localStorage.getItem("upping-cart") || "[]");
      const wishlist = JSON.parse(localStorage.getItem("upping-wishlist") || "[]");
      store.dispatch(hydrateCart(cart));
      store.dispatch(hydrateWishlist(wishlist));
    } catch {}

    const persist = () => {
      const state = store.getState() as RootState | undefined;
      if (state) {
        localStorage.setItem("upping-cart", JSON.stringify(state.cart.items));
        localStorage.setItem("upping-wishlist", JSON.stringify(state.wishlist));
      }
    };
    const unsubscribe = store.subscribe(persist);
    return () => unsubscribe?.();
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
