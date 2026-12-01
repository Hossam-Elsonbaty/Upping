"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { RootState } from "@/store";

export function AuthGate({ locale, children }: { locale: Locale; children: ReactNode }) {
  const router = useRouter();
  const { hydrated, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (hydrated && !user) router.replace(`/${locale}/sign-in`);
  }, [hydrated, locale, router, user]);

  if (!hydrated || !user) return null;
  return children;
}
