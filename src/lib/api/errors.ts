import { StoreError } from "./client";
import type { Locale } from "@/lib/i18n/config";

const messages: Record<string, [string, string]> = {
  OUT_OF_STOCK: ["The requested quantity is out of stock.", "الكمية المطلوبة غير متوفرة."],
  QTY_LIMIT: ["This quantity exceeds the limit for this item.", "هذه الكمية تتجاوز الحد المسموح لهذا المنتج."],
  PROMO_INVALID: ["This promo code cannot be applied.", "لا يمكن تطبيق رمز الخصم هذا."],
  "PROMO_INVALID:not_found": ["Invalid promo code.", "رمز الخصم غير صحيح."],
  "PROMO_INVALID:expired": ["This promo code has expired.", "انتهت صلاحية هذا الرمز."],
  "PROMO_INVALID:min_subtotal": ["The bag total is below the promo minimum.", "إجمالي الحقيبة أقل من الحد الأدنى للخصم."],
  "PROMO_INVALID:usage_limit": ["The usage limit for this promo code has been reached.", "تم بلوغ حد استخدام رمز الخصم هذا."],
  "PROMO_INVALID:inactive": ["This promo code is currently inactive.", "رمز الخصم غير نشط حالياً."],
  UNAUTHENTICATED: ["Please sign in to continue.", "سجلي الدخول للمتابعة."],
  EMAIL_TAKEN: ["An account already exists for this email.", "يوجد حساب بهذا البريد الإلكتروني."],
  INVALID_CREDENTIALS: ["Check your email and password.", "تحققي من البريد الإلكتروني وكلمة المرور."],
  "VALIDATION_ERROR:invalid_code": ["This code is incorrect or unavailable.", "الرمز غير صحيح أو غير متاح."],
  "VALIDATION_ERROR:expired_code": ["This code has expired. Request a new code.", "انتهت صلاحية الرمز. اطلبي رمزاً جديداً."],
  "VALIDATION_ERROR:attempt_limit": ["Too many attempts. Request a new code.", "محاولات كثيرة. اطلبي رمزاً جديداً."],
  TURNSTILE_UNAVAILABLE: ["The security check is temporarily unavailable.", "التحقق الأمني غير متاح مؤقتاً."],
  TURNSTILE_INVALID: ["Please complete the security check again.", "أعيدي إكمال التحقق الأمني."],
  VALIDATION_ERROR: ["Check the submitted fields and try again.", "تحققي من الحقول وحاولي مرة أخرى."],
  RATE_LIMITED: ["Too many requests. Please try again later.", "طلبات كثيرة. حاولي مرة أخرى لاحقاً."],
  NOT_FOUND: ["We could not find a match.", "لم نجد نتيجة مطابقة."],
  "FORBIDDEN:email_not_verified": ["Verify your email before posting a review.", "تحققي من بريدك الإلكتروني قبل إرسال تقييم."],
};

export function storeErrorMessage(error: unknown, locale: Locale) {
  const details = error instanceof StoreError ? error.details : undefined;
  const text = details && (messages[`${details.code}:${details.reason}`] ?? messages[details.code]);
  if (text) return text[locale === "ar" ? 1 : 0];
  return locale === "ar" ? "تعذر إكمال الطلب. حاولي مرة أخرى." : "Could not complete the request. Please try again.";
}
