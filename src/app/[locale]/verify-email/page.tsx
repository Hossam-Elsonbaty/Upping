import { redirect } from "next/navigation";
import { EmailVerificationCard } from "@/components/auth/EmailVerificationCard";
import { mockMode } from "@/lib/api/client";
import { getServerSession } from "@/lib/api/products";
import { isLocale } from "@/lib/i18n/config";

export const metadata = { robots: { index: false, follow: false } };

export default async function VerifyEmailPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  const locale = isLocale(value) ? value : "ar";
  if (mockMode) redirect(`/${locale}/account`);
  const user = await getServerSession();
  if (!user) redirect(`/${locale}/sign-in`);
  if (user.emailVerified) redirect(`/${locale}/account`);
  return <EmailVerificationCard locale={locale} email={user.email} />;
}
