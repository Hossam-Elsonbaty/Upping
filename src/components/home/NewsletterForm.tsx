"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/i18n/config";
import { isValidEmail } from "@/lib/utils/validators";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function NewsletterForm({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const isArabic = locale === "ar";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setSubscribed(false);
      setError(dictionary.home.subscribeError);
      return;
    }
    setError("");
    setSubscribed(true);
  };

  return (
    <form noValidate onSubmit={submit} className="mt-3 grid gap-2 md:mt-0 md:min-w-72">
      <label className="sr-only" htmlFor="newsletter-email">{dictionary.auth.email}</label>
      <input id="newsletter-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); setSubscribed(false); }} aria-invalid={Boolean(error)} aria-describedby={error ? "newsletter-email-error" : undefined} placeholder={dictionary.auth.email} className="min-h-11 min-w-0 rounded-full border border-white/40 bg-white/10 px-4 text-sm text-white placeholder:text-white/80" />
      <button type="submit" className="newsletter-submit min-h-11 rounded-full px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{dictionary.home.subscribeButton} →</button>
      {error ? <p id="newsletter-email-error" role="alert" className="text-sm text-white">{error}</p> : null}
      {subscribed ? <p role="status" aria-live="polite" className="text-sm text-white">{dictionary.home.subscribeSuccess}</p> : null}
      <p className="text-sm text-white/85">{dictionary.home.subscribeNote}</p>
      <span className="sr-only">{isArabic ? "النموذج تجريبي ولا يرسل بياناتك." : "This demo form does not send your data."}</span>
    </form>
  );
}
