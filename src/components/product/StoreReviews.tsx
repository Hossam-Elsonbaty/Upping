"use client";

import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";
import { EmailVerificationNotice } from "@/components/auth/EmailVerificationNotice";
import { Rating } from "@/components/ui/Rating";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { markHelpful, submitReview } from "@/lib/api/store";
import { storeErrorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/i18n/format";
import { StoreError, type StoreSchema } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { RootState } from "@/store";

export function StoreReviews({ locale, dictionary, slug, reviews }: {
  locale: Locale; dictionary: Dictionary; slug: string; reviews: StoreSchema<"ReviewPage">;
}) {
  const ar = locale === "ar";
  const user = useSelector((state: RootState) => state.auth.user);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [pending, setPending] = useState(false);
  return <section className="mt-8 space-y-3">
    <h2 className="text-lg font-bold">{dictionary.product.reviews} ({reviews.total})</h2>
    {!reviews.items.length && <p className="text-sm text-muted">{ar ? "لا توجد تقييمات بعد." : "No reviews yet."}</p>}
    <ul className="grid gap-3 md:grid-cols-2">
      {reviews.items.map((row) => <Review key={row.id} locale={locale} row={row} signedIn={Boolean(user)} />)}
    </ul>
    {error && <p role="alert" className="text-sm text-error">{error}</p>}
    {message ? <p role="status" className="text-sm text-success bg-success-bg">{message}</p> : user && (!user.emailVerified || verificationRequired)
      ? <EmailVerificationNotice locale={locale} email={user.email} forReview />
      : user ? <form className="max-w-lg space-y-3 rounded-2xl border border-sand-200 bg-white p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError("");
        setPending(true);
        try {
          await submitReview(slug, { rating: Number(data.get("rating")), title: String(data.get("title") || ""), body: String(data.get("body") || "") });
          setMessage(ar ? "تم استلام تقييمك للمراجعة." : "Your review was submitted for moderation.");
        } catch (failure) {
          if (failure instanceof StoreError && failure.details?.code === "FORBIDDEN" &&
            (failure.details.reason === "email_not_verified" || failure.details.message === "Verify your email before posting a review.")) {
            setVerificationRequired(true);
          } else setError(storeErrorMessage(failure, locale));
        }
        finally { setPending(false); }
      }}>
      <h3 className="font-bold">{ar ? "اكتبي تقييماً" : "Write a review"}</h3>
      <label className="grid gap-1 text-sm font-bold">{ar ? "التقييم" : "Rating"}
        <select name="rating" className="min-h-11 rounded-xl border border-border-input px-2" defaultValue={5}>
          {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating}</option>)}
        </select>
      </label>
      <Input id="review-title" name="title" label={ar ? "العنوان" : "Title"} maxLength={120} />
      <label className="grid gap-1 text-sm font-bold">{ar ? "نص التقييم" : "Review"}
        <textarea name="body" className="min-h-24 rounded-xl border border-border-input p-2" required maxLength={2000} />
      </label>
      <Button type="submit" disabled={pending}>{ar ? "إرسال التقييم" : "Submit review"}</Button>
    </form> : <Link href={`/${locale}/sign-in`} className="text-sm text-green-900 underline">{ar ? "سجلي الدخول لكتابة تقييم" : "Sign in to write a review"}</Link>}
  </section>;
}

function Review({ locale, row, signedIn }: { locale: Locale; row: StoreSchema<"ReviewRow">; signedIn: boolean }) {
  const ar = locale === "ar";
  const [count, setCount] = useState(row.helpfulCount);
  const [voted, setVoted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <li className="space-y-2 rounded-2xl border border-sand-200 bg-white p-4">
    <div className="flex flex-wrap justify-between gap-2 text-sm"><p className="font-bold">{row.authorName}</p><time dateTime={row.createdAt} className="text-muted">{formatDate(row.createdAt, locale)}</time></div>
    {row.verifiedBuyer && <p className="text-xs text-muted">{ar ? "تم التحقق من الشراء" : "Verified buyer"}</p>}
    <Rating value={row.rating} count={1} locale={locale} />
    {row.title && <h3 className="font-bold">{row.title}</h3>}
    <p className="break-words text-sm">{row.body}</p>
    {signedIn ? <button type="button" disabled={voted || pending} className="min-h-9 text-sm text-green-900 underline" onClick={async () => {
      setPending(true);
      setError("");
      try {
        setCount((await markHelpful(row.id)).helpfulCount);
        setVoted(true);
      } catch (failure) { setError(storeErrorMessage(failure, locale)); }
      finally { setPending(false); }
    }}>{ar ? "مفيد" : "Helpful"} ({count})</button> : <p className="text-xs text-muted">{ar ? "مفيد" : "Helpful"} ({count})</p>}
    {error && <p role="alert" className="text-sm text-error">{error}</p>}
  </li>;
}
