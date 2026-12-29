"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { verifyEmail } from "@/lib/api/store";
import { storeErrorMessage } from "@/lib/api/errors";
import { clearOtpCooldown } from "@/lib/otp-state";
import { signIn } from "@/store/authSlice";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Locale } from "@/lib/i18n/config";
import { ResendCode } from "./ResendCode";
import { normalizeCode } from "./normalizeCode";

export function EmailVerificationCard({ locale, email }: { locale: Locale; email: string }) {
  const ar = locale === "ar";
  const dispatch = useDispatch();
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return <div className="container-shell flex min-h-[60vh] items-center justify-center py-9">
    <section className="w-full max-w-[440px] space-y-4 rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold">{ar ? "تحققي من بريدك الإلكتروني" : "Verify your email"}</h1>
      <p className="text-sm text-muted">
        {ar ? "أدخلي الرمز المكون من ٦ أرقام الذي أرسلناه إلى" : "Enter the 6-digit code we sent to"}{" "}
        <bdi className="break-all font-semibold text-green-900">{email}</bdi>.
      </p>
      <form noValidate className="space-y-3" onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        const code = normalizeCode(String(new FormData(event.currentTarget).get("code") || ""));
        if (!/^\d{6}$/.test(code)) {
          setError(ar ? "أدخلي رمزاً مكوناً من ٦ أرقام." : "Enter a 6-digit code.");
          return;
        }
        setError("");
        setPending(true);
        try {
          const user = await verifyEmail({ email, code });
          clearOtpCooldown("verification", email);
          dispatch(signIn(user));
          router.replace(`/${locale}/account`);
          router.refresh();
        } catch (failure) { setError(storeErrorMessage(failure, locale)); }
        finally { setPending(false); }
      }}>
        <Input id="verification-code" name="code" label={ar ? "رمز التحقق" : "Verification code"}
          dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} error={error} />
        <Button type="submit" disabled={pending} className="w-full">{ar ? "تحقق" : "Verify email"}</Button>
      </form>
      <ResendCode email={email} locale={locale} />
      <Link href={`/${locale}/account`} className="inline-flex min-h-10 items-center text-sm font-semibold text-green-900 underline">
        {ar ? "لاحقاً" : "Verify later"}
      </Link>
    </section>
  </div>;
}
