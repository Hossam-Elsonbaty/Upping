"use client";

import { useEffect, useId, useRef, useState } from "react";
import { requestEmailCode } from "@/lib/api/store";
import { storeErrorMessage } from "@/lib/api/errors";
import type { Locale } from "@/lib/i18n/config";
import { readOtpCooldown, startOtpCooldown } from "@/lib/otp-state";

export function ResendCode({ email, locale }: { email: string; locale: Locale }) {
  const ar = locale === "ar";
  const countdown = useId();
  const cooldown = useRef(0);
  const [remaining, setRemaining] = useState(0);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    cooldown.current = readOtpCooldown("verification", email);
    const update = () => setRemaining(Math.max(0, Math.ceil((cooldown.current - Date.now()) / 1000)));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [email]);

  return <div className="space-y-1">
    <button type="button" className="min-h-10 text-sm font-semibold text-green-900 underline disabled:text-muted disabled:no-underline"
      aria-describedby={remaining > 0 ? countdown : undefined}
      disabled={pending || remaining > 0} onClick={async () => {
        if (cooldown.current > Date.now()) return;
        setMessage("");
        setError("");
        setPending(true);
        try {
          await requestEmailCode({ email, locale });
          cooldown.current = startOtpCooldown("verification", email);
          setRemaining(60);
          setMessage(ar ? "طلبنا إرسال رمز جديد. تحققي من بريدك الإلكتروني." : "We requested a new code. Check your email.");
        } catch (failure) { setError(storeErrorMessage(failure, locale)); }
        finally { setPending(false); }
      }}>
      {ar ? "إعادة إرسال الرمز" : "Resend code"}
    </button>
    {remaining > 0 && <p id={countdown} className="text-xs text-muted">
      {ar ? `يمكنك طلب رمز جديد خلال ${remaining} ثانية.` : `You can request a new code in ${remaining}s.`}
    </p>}
    {message && <p role="status" className="text-sm text-success bg-success-bg">{message}</p>}
    {error && <p role="alert" className="text-sm text-error">{error}</p>}
  </div>;
}
