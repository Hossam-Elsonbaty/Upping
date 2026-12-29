import Link from "next/link";
import { redirect } from "next/navigation";
import { serverStore } from "@/lib/api/server";
import { getServerSession } from "@/lib/api/products";
import { queryString, StoreError, type StoreSchema } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { formatDate } from "@/lib/i18n/format";
import { Price } from "@/components/ui/Price";
import { OrderTimeline, statusLabel } from "./OrderTimeline";
import { EmailVerificationNotice } from "@/components/auth/EmailVerificationNotice";
import { AddressBook, ProfileEditor, SignOutButton } from "./AccountSettings";

export async function StoreAccount({ locale, dictionary, section, orderNumber, page }: {
  locale: Locale; dictionary: Dictionary; section: string; orderNumber?: string; page: number;
}) {
  const user = await getServerSession();
  if (!user) redirect(`/${locale}/sign-in`);
  const ar = locale === "ar";
  const base = `/${locale}/account`;
  const orders = section === "orders"
    ? await serverStore<StoreSchema<"PagedOfOrderSummary">>(`/me/orders${queryString({ page })}`)
    : undefined;
  const addresses = section === "addresses" ? await serverStore<StoreSchema<"AddressView">[]>("/me/addresses") : undefined;
  let order: StoreSchema<"OrderView"> | undefined;
  if (orders?.items.length || (orders && orderNumber)) {
    const number = orderNumber || orders.items[0].orderNumber;
    try { order = await serverStore<StoreSchema<"OrderView">>(`/me/orders/${encodeURIComponent(number)}`); }
    catch (error) { if (!(error instanceof StoreError && error.status === 404)) throw error; }
  }
  return <div className="account-page container-shell max-w-2xl space-y-5 py-7">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0"><h1 className="break-words text-2xl font-bold">{user.name}</h1><p className="break-all text-sm text-muted">{user.email}</p></div>
      <SignOutButton locale={locale} />
    </header>
    {!user.emailVerified && <EmailVerificationNotice locale={locale} email={user.email} />}
    <nav aria-label={dictionary.account.title} className="flex flex-wrap gap-3 text-sm text-green-900">
      <Link href={base} className="underline">{ar ? "الطلبات" : "Orders"}</Link>
      <Link href={`${base}?section=profile`} className="underline">{ar ? "الملف الشخصي" : "Profile"}</Link>
      <Link href={`${base}?section=addresses`} className="underline">{dictionary.account.addresses}</Link>
      <Link href={`/${locale}/wishlist`} className="underline">{dictionary.account.wishlist}</Link>
    </nav>
    {section === "profile" && <ProfileEditor locale={locale} user={user} />}
    {addresses && <AddressBook locale={locale} addresses={addresses} />}
    {orderNumber && orders && !order && <p role="status" className="bg-info-bg text-info"><span aria-hidden="true">ⓘ </span>{ar ? "لم نجد هذا الطلب." : "Order not found."}</p>}
    {order && <section className="space-y-4 rounded-2xl border border-sand-200 bg-white p-4">
      <h2 className="font-bold"><bdi>{order.orderNumber}</bdi> · {statusLabel(order.status, locale)}</h2>
      <OrderTimeline history={order.history} locale={locale} />
      <ul className="space-y-2 text-sm">
        {order.items.map((line) => <li key={line.variantId} className="flex justify-between gap-2">
          <span>{line.name[locale]} × {line.quantity}</span><Price value={line.lineTotal} locale={locale} />
        </li>)}
      </ul>
    </section>}
    {orders && <section className="space-y-3">
      <h2 className="font-bold">{ar ? "سجل الطلبات" : "Order history"}</h2>
      {!orders.items.length && <p className="text-sm text-muted">{ar ? "لا توجد طلبات بعد." : "No orders yet."}</p>}
      <ul className="space-y-2">
        {orders.items.map((row) => <li key={row.orderNumber}>
          <Link href={`${base}${queryString({ order: row.orderNumber, page })}`} className="flex justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-sm">
            <span><bdi className="font-bold">{row.orderNumber}</bdi><span className="block text-xs text-muted">{formatDate(row.placedAt, locale)} · {statusLabel(row.status, locale)}</span></span>
            <Price value={row.total} locale={locale} />
          </Link>
        </li>)}
      </ul>
      {orders.pages > 1 && <nav aria-label={ar ? "صفحات الطلبات" : "Order pages"} className="flex gap-4 text-sm text-green-900">
        {orders.page > 1 && <Link href={`${base}?page=${orders.page - 1}`}>{ar ? "السابق" : "Previous"}</Link>}
        {orders.page < orders.pages && <Link href={`${base}?page=${orders.page + 1}`}>{ar ? "التالي" : "Next"}</Link>}
      </nav>}
    </section>}
  </div>;
}
