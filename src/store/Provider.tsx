"use client";

import { Provider } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { makeStore, type AppStore } from "./index";
import { hydrateCart, type CartItem } from "./cartSlice";
import { hydrateWishlist } from "./wishlistSlice";
import { hydrateAuth, type DemoUser } from "./authSlice";
import { mockMode } from "@/lib/api/client";
import { getWishlist, mergeWishlist } from "@/lib/api/store";

function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
}

const liveWishlistKey = "upping-guest-wishlist";

export async function syncWishlist(ids: string[]) {
  const valid = ids.filter((id) => /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id));
  const result = valid.length ? await mergeWishlist({ ids: valid }) : await getWishlist();
  localStorage.removeItem(liveWishlistKey);
  return result.ids;
}

export function StoreProvider({ children, initialUser = null }: { children: React.ReactNode; initialUser?: DemoUser | null }) {
  const [initialSession] = useState(initialUser);
  const bootstrapped = useRef(false);
  const [store] = useState<AppStore>(() => {
    const state = makeStore();
    if (!mockMode) state.dispatch(hydrateAuth(initialSession));
    return state;
  });

  useEffect(() => {
    const cartKey = mockMode ? "upping-cart" : "upping-store-cart";
    const wishlistKey = mockMode ? "upping-wishlist" : liveWishlistKey;
    const saved = readLocal<CartItem[]>(cartKey, []);
    const cart = Array.isArray(saved) ? saved.filter((item) => item && typeof item.productId === "string" &&
      (mockMode || typeof item.variantId === "string") && Number.isInteger(item.quantity) && item.quantity > 0) : [];
    const savedWishlist = readLocal<string[]>(wishlistKey, []);
    const wishlist = Array.isArray(savedWishlist) ? savedWishlist.filter((id) => typeof id === "string") : [];
    if (!bootstrapped.current) {
      bootstrapped.current = true;
      store.dispatch(hydrateCart(cart));
      if (mockMode || !initialSession) store.dispatch(hydrateWishlist(wishlist));
      if (mockMode) store.dispatch(hydrateAuth(readLocal("upping-user", null)));
    }

    let active = true;
    if (!mockMode && initialSession) {
      syncWishlist(wishlist).then((ids) => {
        if (active && store.getState().auth.user?.id === initialSession.id) store.dispatch(hydrateWishlist(ids));
      }).catch(() => {});
    }
    const unsubscribe = store.subscribe(() => {
      const state = store.getState();
      localStorage.setItem(cartKey, JSON.stringify(state.cart.items));
      if (mockMode || !state.auth.user) localStorage.setItem(wishlistKey, JSON.stringify(state.wishlist));
      if (mockMode) localStorage.setItem("upping-user", JSON.stringify(state.auth.user));
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [initialSession, store]);

  return <Provider store={store}>{children}</Provider>;
}
