import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { AuthGate } from "@/components/auth/AuthGate";

export default async function WishlistPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params; const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  return <AuthGate locale={locale}><WishlistView locale={locale} dictionary={dictionary} /></AuthGate>;
}
