"use client";

import { Provider } from "react-redux";
import { useEffect, useState } from "react";
import { makeStore, AppStore, RootState } from "./index";
import { hydrateCart, type CartItem } from "./cartSlice";
import { products } from "@/mocks/products";
import { hydrateWishlist } from "./wishlistSlice";
import { hydrateAuth } from "./authSlice";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    try {
      const savedCart: CartItem[] = JSON.parse(localStorage.getItem("upping-cart") || "[]");
      const cart = savedCart.map((item) => {
        const image = products.find((product) => product.id === item.productId)?.images[0];
        return image ? { ...item, image } : item;
      });
      const wishlist = JSON.parse(localStorage.getItem("upping-wishlist") || "[]");
      const user = JSON.parse(localStorage.getItem("upping-user") || "null");
      store.dispatch(hydrateCart(cart));
      store.dispatch(hydrateWishlist(wishlist));
      store.dispatch(hydrateAuth(user));
    } catch {}

    const persist = () => {
      const state = store.getState() as RootState | undefined;
      if (state) {
        localStorage.setItem("upping-cart", JSON.stringify(state.cart.items));
        localStorage.setItem("upping-wishlist", JSON.stringify(state.wishlist));
        localStorage.setItem("upping-user", JSON.stringify(state.auth.user));
      }
    };
    const unsubscribe = store.subscribe(persist);
    return () => unsubscribe?.();
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
