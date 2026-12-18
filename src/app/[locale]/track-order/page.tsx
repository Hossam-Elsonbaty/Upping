import { isLocale } from "@/lib/i18n/config";
import { TrackOrder } from "@/components/account/TrackOrder";

export const metadata = { robots: { index: false, follow: false } };

export default async function TrackOrderPage({ params, searchParams }: {
  params: Promise<{ locale: string }>; searchParams: Promise<{ order?: string }>;
}) {
  const { locale } = await params;
  const { order } = await searchParams;
  return <TrackOrder locale={isLocale(locale) ? locale : "ar"} number={typeof order === "string" ? order : ""} />;
}
