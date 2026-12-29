import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { ResendCode } from "./ResendCode";

export function EmailVerificationNotice({ email, locale, forReview = false }: {
  email: string; locale: Locale; forReview?: boolean;
}) {
  const ar = locale === "ar";
  return <div className="space-y-1 rounded-2xl border border-sand-200 bg-info-bg p-4 text-sm text-info">
    <p className="font-semibold"><span aria-hidden="true">ⓘ </span>{forReview
      ? (ar ? "تحققي من بريدك الإلكتروني قبل إرسال تقييم." : "Verify your email before posting a review.")
      : (ar ? "تحققي من بريدك الإلكتروني." : "Verify your email.")}</p>
    <Link href={`/${locale}/verify-email`} className="inline-flex min-h-10 items-center text-sm font-semibold text-green-900 underline">
      {ar ? "إدخال رمز التحقق" : "Enter verification code"}
    </Link>
    <ResendCode locale={locale} email={email} />
  </div>;
}
