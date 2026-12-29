"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { forgotPassword, resetPassword } from "@/lib/api/store";
import { storeErrorMessage } from "@/lib/api/errors";
import { isValidEmail } from "@/lib/utils/validators";
import { Turnstile, useTurnstile } from "./Turnstile";
import { normalizeCode } from "./normalizeCode";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Locale } from "@/lib/i18n/config";

const resetEmailKey = "upping-password-reset-email";

function subscribeToStorage(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

function readSavedEmail() {
  try { return sessionStorage.getItem(resetEmailKey) || ""; }
  catch { return ""; }
}

export function PasswordRecoveryCard({ locale, mode }: { locale: Locale; mode: "request" | "reset" }) {
  const ar = locale === "ar";
  const reset = mode === "reset";
  const router = useRouter();
  const challenge = useTurnstile(!reset);
  const savedEmail = useSyncExternalStore(subscribeToStorage, readSavedEmail, () => "");
  const [emailDraft, setEmailDraft] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [complete, setComplete] = useState(false);


  const title = reset ? (ar ? "إعادة تعيين كلمة المرور" : "Reset your password") : (ar ? "نسيت كلمة المرور؟" : "Forgot your password?");
  const emailCopy = ar ? "البريد الإلكتروني" : "Email";
  return <div className="container-shell flex min-h-[60vh] items-center justify-center py-9">
    <section className="w-full max-w-[440px] space-y-4 rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      {complete ? <p role="status" className="text-sm text-success bg-success-bg">{ar ? "تم تغيير كلمة المرور. سجلي الدخول بكلمة المرور الجديدة." : "Password updated. Sign in with your new password."}</p> : <>
        <p className="text-sm text-muted">{reset
          ? (ar ? "إذا كان لديك حساب، فستجدين رمز إعادة التعيين في بريدك الإلكتروني." : "If an account exists, you’ll find the reset code in your email.")
          : (ar ? "أدخلي بريدك الإلكتروني لطلب رمز إعادة التعيين." : "Enter your email to request a password reset code.")}</p>
        <form noValidate className="space-y-3" onSubmit={async (event) => {
          event.preventDefault();
          if (pending || !challenge.ready) return;
          const data = new FormData(event.currentTarget);
          const email = String(data.get("email") || "").trim();
          const code = normalizeCode(String(data.get("code") || ""));
          const password = String(data.get("password") || "");
          const confirmation = String(data.get("confirmation") || "");
          const next: Record<string, string> = {};
          if (!isValidEmail(email)) next.email = ar ? "أدخلي بريداً إلكترونياً صحيحاً." : "Enter a valid email address.";
          if (reset && !/^\d{6}$/.test(code)) next.code = ar ? "أدخلي رمزاً مكوناً من ٦ أرقام." : "Enter a 6-digit code.";
          if (reset && password.length < 8) next.password = ar ? "استخدمي ٨ أحرف على الأقل." : "Use at least 8 characters.";
          if (reset && password !== confirmation) next.confirmation = ar ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.";
          setErrors(next);
          if (Object.keys(next).length) return;
          setPending(true);
          try {
            if (reset) {
              await resetPassword({ email, code, token: null, newPassword: password });
              try { sessionStorage.removeItem(resetEmailKey); } catch {}
              setComplete(true);
            } else {
              await forgotPassword({ email, locale }, challenge.token);
              try { sessionStorage.setItem(resetEmailKey, email); } catch {}
              router.push(`/${locale}/reset-password`);
            }
          } catch (failure) {
            setErrors({ form: storeErrorMessage(failure, locale) });
          } finally {
            setPending(false);
            challenge.reset();
          }
        }}>
          {errors.form && <p role="alert" className="rounded-xl bg-error-bg p-3 text-sm text-error">{errors.form}</p>}
          <Input id="recovery-email" name="email" type="email" label={emailCopy} autoComplete="email" error={errors.email}
            value={emailDraft ?? savedEmail} onChange={(event) => setEmailDraft(event.target.value)} />
          {reset && <>
            <Input id="reset-code" name="code" label={ar ? "رمز إعادة التعيين" : "Reset code"}
              dir="ltr" autoComplete="one-time-code" inputMode="numeric" maxLength={6} error={errors.code} />
            <Input id="new-password" name="password" label={ar ? "كلمة المرور الجديدة" : "New password"}
              type="password" autoComplete="new-password" maxLength={1024} error={errors.password} />
            <Input id="confirm-new-password" name="confirmation" label={ar ? "تأكيد كلمة المرور الجديدة" : "Confirm new password"}
              type="password" autoComplete="new-password" maxLength={1024} error={errors.confirmation} />
          </>}
          <Turnstile action="forgot_password" locale={locale} challenge={challenge} />
          <Button type="submit" disabled={pending || !challenge.ready} className="w-full">
            {reset ? (ar ? "حفظ كلمة المرور الجديدة" : "Save new password") : (ar ? "إرسال الرمز" : "Send code")}
          </Button>
        </form>
        <Link href={`/${locale}/${reset ? "forgot-password" : "reset-password"}`}
          className="inline-flex min-h-10 items-center text-sm text-green-900 underline">
          {reset ? (ar ? "طلب رمز آخر" : "Request another code") : (ar ? "لديّ رمز بالفعل" : "I already have a code")}
        </Link>
      </>}
      <Link href={`/${locale}/sign-in`} className="block text-sm text-green-900 underline">
        {ar ? "العودة إلى تسجيل الدخول" : "Back to sign in"}
      </Link>
    </section>
  </div>;
}
