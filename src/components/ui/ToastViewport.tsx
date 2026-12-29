"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { Icon } from "@/components/ui/Icon";

type ToastKind = "bag-added" | "wishlist-added" | "wishlist-removed";
type ToastMessage = { id: number; kind: ToastKind };

const ToastContext = createContext<((kind: ToastKind) => void) | null>(null);

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast requires a ToastProvider");
  return showToast;
}

function ToastItem({ toast, locale, dictionary, removeToast }: {
  toast: ToastMessage;
  locale: Locale;
  dictionary: Dictionary;
  removeToast: (id: number) => void;
}) {
  const remaining = useRef(3000);
  const startedAt = useRef(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const dismiss = () => removeToast(toast.id);
    const resume = () => {
      if (timer.current !== null) return;
      startedAt.current = Date.now();
      timer.current = window.setTimeout(dismiss, remaining.current);
    };
    resume();
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
    };
  }, [removeToast, toast.id]);

  const pause = () => {
    if (timer.current === null) return;
    window.clearTimeout(timer.current);
    timer.current = null;
    remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
  };
  const resume = () => {
    if (timer.current !== null) return;
    startedAt.current = Date.now();
    timer.current = window.setTimeout(() => removeToast(toast.id), remaining.current);
  };
  const message = toast.kind === "bag-added"
    ? dictionary.toast.addedToBag
    : toast.kind === "wishlist-added" ? dictionary.toast.addedToWishlist : dictionary.toast.removedFromWishlist;

  return (
    <div role="status" aria-live="polite" onMouseEnter={pause} onMouseLeave={resume} className="flex items-center gap-3 dark-surface rounded-2xl bg-green-900 px-4 py-3 text-sand-100 shadow-xl">
      <span className="min-w-0 flex-1 text-sm font-semibold"><Icon name={toast.kind === "bag-added" ? "bag" : "heart"} aria-hidden="true" className="me-1 inline h-4 w-4 text-gold-300" />{message}</span>
      {toast.kind === "bag-added" ? <Link href={`/${locale}/cart`} className="shrink-0 rounded-full bg-gold-500 px-3 py-2 text-sm font-bold text-green-900 hover:bg-gold-300">{dictionary.toast.viewBag}</Link> : null}
      <button type="button" aria-label={dictionary.common.close} onClick={() => removeToast(toast.id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/10"><Icon name="close" className="h-4 w-4" /></button>
    </div>
  );
}

export function ToastProvider({ children, locale, dictionary }: { children: ReactNode; locale: Locale; dictionary: Dictionary }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);
  const showToast = useCallback((kind: ToastKind) => {
    const toast = { id: nextId.current++, kind };
    setToasts((current) => [...current.slice(-2), toast]);
  }, []);
  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return <ToastContext.Provider value={showToast}>
    {children}
    {toasts.length > 0 && <div role="region" className="toast-viewport fixed bottom-5 left-1/2 z-[90] flex w-[calc(100vw-2rem)] -translate-x-1/2 flex-col gap-2 sm:w-auto md:left-auto md:end-6 md:w-80 md:translate-x-0" aria-label={dictionary.toast.notifications}>
      {toasts.map((toast) => <ToastItem key={toast.id} toast={toast} locale={locale} dictionary={dictionary} removeToast={removeToast} />)}
    </div>}
  </ToastContext.Provider>;
}
