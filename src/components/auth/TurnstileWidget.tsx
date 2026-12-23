"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { TurnstileAction } from "./Turnstile";

type TurnstileApi = {
  render: (container: HTMLElement, options: {
    sitekey: string; action: TurnstileAction; language: Locale; size: "compact" | "flexible"; theme: "light";
    callback: (token: string) => void;
    "expired-callback": () => void; "timeout-callback": () => void;
    "error-callback": () => void; "response-field": false;
  }) => string;
  remove: (widget: string) => void;
  reset: (widget: string) => void;
};

declare global {
  interface Window { turnstile?: TurnstileApi }
}

export default function TurnstileWidget({ sitekey, action, locale, onToken }: {
  sitekey: string; action: TurnstileAction; locale: Locale; onToken: (token: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const compactMode = useRef(false);
  const [compact, setCompact] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const ar = locale === "ar";

  useEffect(() => {
    const element = container.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width < 300;
      if (next !== compactMode.current) {
        compactMode.current = next;
        onToken("");
        setCompact(next);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [onToken]);

  useEffect(() => {
    const api = window.turnstile;
    if (!loaded || !api || !container.current) return;
    const invalidate = () => onToken("");
    try {
      widget.current = api.render(container.current, {
        sitekey, action, language: locale, size: compact ? "compact" : "flexible", theme: "light", "response-field": false,
        callback: (token) => { setFailed(false); onToken(token); },
        "expired-callback": invalidate,
        "timeout-callback": invalidate,
        "error-callback": () => { invalidate(); setFailed(true); },
      });
    } catch {
      queueMicrotask(() => setFailed(true));
    }
    return () => {
      if (widget.current) api.remove(widget.current);
      widget.current = null;
    };
  }, [action, compact, loaded, locale, onToken, sitekey]);

  return <div>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      strategy="afterInteractive" onReady={() => setLoaded(true)} onError={() => setFailed(true)} />
    <div ref={container} dir="ltr" className="w-full" data-turnstile-action={action} />
    {failed && <p role="alert" className="rounded-lg bg-white p-2 text-xs text-red-700">
      {ar ? "تعذر إكمال التحقق الأمني." : "The security check could not be completed."}{" "}
      {loaded && <button type="button" className="font-bold underline" onClick={() => {
        const id = widget.current;
        if (id) { setFailed(false); window.turnstile?.reset(id); }
        else window.location.reload();
      }}>{ar ? "حاولي مرة أخرى" : "Try again"}</button>}
    </p>}
  </div>;
}
