"use client";

import { useSyncExternalStore } from "react";
import { receiptEmail } from "@/lib/receipt";
import type { Locale } from "@/lib/i18n/config";

function subscribeToReceipts(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

export function ReceiptNotice({ order, locale }: { order: string; locale: Locale }) {
  const email = useSyncExternalStore(subscribeToReceipts, () => receiptEmail(order), () => "");
  if (!email) return null;
  return <p className="mt-3 text-sm text-muted">
    {locale === "ar" ? "تم إرسال إيصال الطلب إلى" : "We sent your receipt to"}{" "}
    <bdi className="break-all font-semibold text-green-900">{email}</bdi>.
  </p>;
}
