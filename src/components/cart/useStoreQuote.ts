"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { getQuote } from "@/lib/api/store";
import type { StoreSchema } from "@/lib/api/client";
import type { RootState } from "@/store";

export function useStoreQuote() {
  const { items, promoCode } = useSelector((state: RootState) => state.cart);
  const userId = useSelector((state: RootState) => state.auth.user?.id);
  const request = useMemo(() => ({
    items: items.flatMap((item) => item.variantId ? [{ variantId: item.variantId, quantity: item.quantity }] : []),
    promoCode: promoCode || null,
  }), [items, promoCode]);
  const [result, setResult] = useState<{ request: typeof request; userId?: string; quote?: StoreSchema<"CheckoutQuote">; error?: unknown }>();

  useEffect(() => {
    if (!request.items.length) return;
    const controller = new AbortController();
    getQuote(request, controller.signal).then((quote) => {
      if (!controller.signal.aborted) setResult({ request, userId, quote });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ request, userId, error });
    });
    return () => controller.abort();
  }, [request, userId]);

  const current = result?.request === request && result.userId === userId ? result : undefined;
  return { items, request, quote: current?.quote, error: current?.error, loading: request.items.length > 0 && !current };
}
