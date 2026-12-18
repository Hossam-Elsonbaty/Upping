import { PasswordRecoveryCard } from "@/components/auth/PasswordRecoveryCard";
import { isLocale } from "@/lib/i18n/config";

export const metadata = { robots: { index: false, follow: false } };

export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <PasswordRecoveryCard locale={isLocale(locale) ? locale : "ar"} mode="request" />;
}
