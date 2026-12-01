"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { RootState } from "@/store";
import { removeToast, type ToastMessage } from "@/store/toastSlice";
import { Icon } from "@/components/ui/Icon";

function ToastItem({ toast, locale, dictionary }: { toast: ToastMessage; locale: Locale; dictionary: Dictionary }) {
  const dispatch = useDispatch();
  const remaining = useRef(3000);
  const startedAt = useRef(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const dismiss = () => dispatch(removeToast(toast.id));
    const resume = () => {
      if (timer.current !== null) return;
      startedAt.current = Date.now();
      timer.current = window.setTimeout(dismiss, remaining.current);
    };
    resume();
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, [dispatch, toast.id]);

  const pause = () => {
    if (timer.current === null) return;
    window.clearTimeout(timer.current);
    timer.current = null;
    remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
  };
  const resume = () => {
    if (timer.current !== null) return;
    startedAt.current = Date.now();
    timer.current = window.setTimeout(() => dispatch(removeToast(toast.id)), remaining.current);
  };
  const message = toast.kind === "bag-added"
    ? dictionary.toast.addedToBag
    : toast.kind === "wishlist-added" ? dictionary.toast.addedToWishlist : dictionary.toast.removedFromWishlist;

  return (
    <div role="status" aria-live="polite" onMouseEnter={pause} onMouseLeave={resume} className="flex items-center gap-3 rounded-2xl bg-plum px-4 py-3 text-white shadow-xl">
      <span className="min-w-0 flex-1 text-sm font-semibold">{message}</span>
      {toast.kind === "bag-added" ? <Link href={`/${locale}/cart`} className="shrink-0 rounded-full bg-white px-3 py-2 text-sm font-bold text-primary hover:bg-blush">{dictionary.toast.viewBag}</Link> : null}
      <button type="button" aria-label={dictionary.common.close} onClick={() => dispatch(removeToast(toast.id))} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/10"><Icon name="close" className="h-4 w-4" /></button>
    </div>
  );
}

export function ToastViewport({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const toasts = useSelector((state: RootState) => state.toasts);
  if (!toasts.length) return null;

  return <div role="region" className="toast-viewport fixed bottom-5 left-1/2 z-[90] flex w-[calc(100vw-2rem)] -translate-x-1/2 flex-col gap-2 sm:w-auto md:left-auto md:end-6 md:w-80 md:translate-x-0" aria-label={dictionary.toast.notifications}>
    {toasts.map((toast) => <ToastItem key={toast.id} toast={toast} locale={locale} dictionary={dictionary} />)}
  </div>;
}
