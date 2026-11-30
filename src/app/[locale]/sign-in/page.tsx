import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { AuthCard } from "@/components/auth/AuthCard";

export default async function SignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params; const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  return <AuthCard locale={locale} dictionary={dictionary} mode="sign-in" />;
}
