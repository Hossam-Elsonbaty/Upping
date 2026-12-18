import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { ResendCode } from "./ResendCode";

export function EmailVerificationNotice({ email, locale, forReview = false }: {
  email: string; locale: Locale; forReview?: boolean;
}) {
  const ar = locale === "ar";
  return <div className="space-y-1 rounded-2xl border border-border bg-blush-light p-4 text-sm text-plum">
    <p className="font-semibold">{forReview
      ? (ar ? "تحققي من بريدك الإلكتروني قبل إرسال تقييم." : "Verify your email before posting a review.")
      : (ar ? "تحققي من بريدك الإلكتروني." : "Verify your email.")}</p>
    <Link href={`/${locale}/verify-email`} className="inline-flex min-h-10 items-center text-sm font-semibold text-primary underline">
      {ar ? "إدخال رمز التحقق" : "Enter verification code"}
    </Link>
    <ResendCode locale={locale} email={email} />
  </div>;
}
