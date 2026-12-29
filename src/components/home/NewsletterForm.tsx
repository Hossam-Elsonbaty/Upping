"use client";

import { useState, type FormEvent } from "react";
import { mockMode } from "@/lib/api/client";
import { subscribe } from "@/lib/api/store";
import type { Locale } from "@/lib/i18n/config";
import { isValidEmail } from "@/lib/utils/validators";
import { Turnstile, useTurnstile } from "@/components/auth/Turnstile";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function NewsletterForm({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const challenge = useTurnstile();
  const [subscribed, setSubscribed] = useState(false);
  const isArabic = locale === "ar";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || !challenge.ready) return;
    if (!isValidEmail(email)) {
      setSubscribed(false);
      setError(dictionary.home.subscribeError);
      return;
    }
    setError("");
    setPending(true);
    try {
      if (!mockMode) await subscribe({ email: email.trim(), locale, source: "storefront" }, challenge.token);
      setSubscribed(true);
    } catch {
      setError(isArabic ? "تعذر الاشتراك. حاولي مرة أخرى." : "Subscription failed. Please try again.");
    } finally {
      challenge.reset();
      setPending(false);
    }
  };

  return (
    <form noValidate onSubmit={submit} className="mt-3 grid gap-2 md:mt-0 md:min-w-72">
      <label className="sr-only" htmlFor="newsletter-email">{dictionary.auth.email}</label>
      <input id="newsletter-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); setSubscribed(false); }} aria-invalid={Boolean(error)} aria-describedby={error ? "newsletter-email-error" : undefined} placeholder={dictionary.auth.email} className="min-h-11 min-w-0 rounded-full border border-border-input bg-white px-4 text-sm text-green-900 placeholder:text-muted" />
      <Turnstile action="newsletter" locale={locale} challenge={challenge} />
      <button type="submit" disabled={pending || !challenge.ready} className="newsletter-submit min-h-11 rounded-full px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300">{dictionary.home.subscribeButton} →</button>
      {error ? <p id="newsletter-email-error" role="alert" className="text-sm text-error bg-error-bg">{error}</p> : null}
      {subscribed ? <p role="status" aria-live="polite" className="text-sm text-success bg-success-bg">{dictionary.home.subscribeSuccess}</p> : null}
      <p className="text-sm text-sand-100">{dictionary.home.subscribeNote}</p>
    </form>
  );
}
