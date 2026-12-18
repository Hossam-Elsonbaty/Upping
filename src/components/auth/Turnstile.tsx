"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { mockMode } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";

export type TurnstileAction = "register" | "login" | "forgot_password" | "newsletter" | "guest_checkout";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
const TurnstileWidget = lazy(() => import("./TurnstileWidget"));

export function useTurnstile(required = true) {
  const enabled = Boolean(required && siteKey && !mockMode);
  const [token, setToken] = useState("");
  const [generation, setGeneration] = useState(0);
  return {
    enabled, token: enabled ? token : undefined, ready: !enabled || Boolean(token), setToken, generation,
    reset: () => { if (enabled) { setToken(""); setGeneration((value) => value + 1); } },
  };
}

type TurnstileProps = { action: TurnstileAction; locale: Locale; challenge: ReturnType<typeof useTurnstile> };

export function Turnstile(props: TurnstileProps) {
  if (!props.challenge.enabled || !siteKey) return null;
  return <DeferredWidget {...props} sitekey={siteKey} />;
}

function DeferredWidget({ action, locale, challenge, sitekey }: TurnstileProps & { sitekey: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    const form = slot.current?.closest("form");
    if (!form || activated) return;
    const activate = () => setActivated(true);
    form.addEventListener("focusin", activate);
    form.addEventListener("pointerdown", activate);
    if (form.matches(":focus-within")) activate();

    // Initial visibility alone is not an interaction. The form must enter the
    // viewport after a scroll, or receive focus or a pointer interaction.
    const startY = window.scrollY;
    let wasOutside = false;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) wasOutside = true;
      else if (wasOutside && window.scrollY !== startY) activate();
    });
    observer?.observe(form);

    return () => {
      form.removeEventListener("focusin", activate);
      form.removeEventListener("pointerdown", activate);
      observer?.disconnect();
    };
  }, [activated]);

  return <div ref={slot} className="min-h-[140px] min-w-0">
    {activated && <Suspense fallback={null}>
      <TurnstileWidget key={`${action}-${locale}-${challenge.generation}`} sitekey={sitekey}
        action={action} locale={locale} onToken={challenge.setToken} />
    </Suspense>}
  </div>;
}
