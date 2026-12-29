import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReceiptNotice } from "@/components/checkout/ReceiptNotice";
import { isLocale } from "@/lib/i18n/config";

export const metadata = { robots: { index: false, follow: false } };

export default async function Confirmation({ params, searchParams }: {
  params: Promise<{ locale: string }>; searchParams: Promise<{ order?: string }>;
}) {
  const { locale } = await params;
  const { order } = await searchParams;
  if (!isLocale(locale) || typeof order !== "string" || !/^UP-[A-Z0-9-]+$/i.test(order)) notFound();
  const ar = locale === "ar";
  return <div className="container-shell max-w-lg py-12 text-center">
    <Logo centered />
    <div aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-bg text-2xl text-success">✓</div>
    <h1 className="mt-5 text-3xl font-bold">{ar ? "تم الطلب بنجاح" : "Order placed"}</h1>
    <p className="mt-3">{ar ? "رقم الطلب" : "Order number"} <bdi className="font-bold">{order}</bdi></p>
    <ReceiptNotice order={order} locale={locale} />
    <Link href={`/${locale}/track-order?order=${encodeURIComponent(order)}`}
      className="mt-5 inline-flex min-h-11 items-center rounded-full bg-green-900 px-5 font-bold text-sand-100">
      {ar ? "تتبع الطلب" : "Track order"}
    </Link>
  </div>;
}
