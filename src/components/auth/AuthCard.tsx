"use client";

import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDispatch, useStore } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { signIn } from "@/store/authSlice";
import { mockLogin, mockRegister } from "@/lib/api/auth";
import { mockMode, StoreError } from "@/lib/api/client";
import { storeErrorMessage } from "@/lib/api/errors";
import { activateCustomer, login, register } from "@/lib/api/store";
import { syncWishlist } from "@/store/Provider";
import { hydrateWishlist } from "@/store/wishlistSlice";
import type { AppStore } from "@/store";
import { isValidEmail, isValidPhone } from "@/lib/utils/validators";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { startOtpCooldown } from "@/lib/otp-state";
import { Turnstile, useTurnstile } from "./Turnstile";
import { Icon } from "@/components/ui/Icon";

export function AuthCard({ locale, dictionary, mode }: { locale: Locale; dictionary: Dictionary; mode: "sign-in"|"sign-up" }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const store = useStore.withTypes<AppStore>()();
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [submitError, setSubmitError] = useState("");
  const [activation, setActivation] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);
  const isSignUp = mode === "sign-up";
  const challenge = useTurnstile();

  const validate = (data: FormData) => {
    const next: Record<string,string> = {};
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const password = String(data.get("password") || "");
    const confirm = String(data.get("confirm") || "");

    if (isSignUp && name.length < 2) next.name = locale === "ar" ? "أدخلي الاسم الكامل" : "Enter your full name";
    if (!isValidEmail(email)) next.email = locale === "ar" ? "البريد الإلكتروني غير صحيح" : "Enter a valid email";
    if (isSignUp && !isValidPhone(phone)) next.phone = locale === "ar" ? "رقم الهاتف غير صحيح" : "Enter a valid phone number";
    if (activation ? !password : password.length < 8) next.password = locale === "ar" ? "أدخلي كلمة مرور صحيحة" : "Enter a valid password";
    if (isSignUp && !activation && confirm !== password) next.confirm = locale === "ar" ? "كلمتا المرور غير متطابقتين" : "Passwords do not match";
    if (isSignUp && data.get("terms") !== "on") next.terms = locale === "ar" ? "يجب الموافقة على الشروط" : "You must accept the terms";
    return next;
  };

  return (
    <div className="container-shell flex min-h-[70vh] items-center justify-center py-12">
      <form noValidate className="w-full max-w-[440px] rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8" onSubmit={async (event) => {
        event.preventDefault();
        if (!challenge.ready || pending) return;
        setSubmitError("");
        const data = new FormData(event.currentTarget);
        const next = validate(data);
        setErrors(next);
        if (Object.keys(next).length) {
          setSubmitError(locale === "ar" ? "يرجى تصحيح الحقول الموضحة" : "Please correct the highlighted fields");
          return;
        }
        const credentials = { name:String(data.get("name") || ""), email:String(data.get("email") || "").trim(), phone:String(data.get("phone") || ""), password:String(data.get("password") || "") };
        setPending(true);
        try {
          let verifyEmail = false;
          if (mockMode) {
            const result = isSignUp ? await mockRegister(credentials) : await mockLogin(credentials);
            dispatch(signIn(result.user));
          } else {
            const user = isSignUp
              ? await (activation ? activateCustomer : register)({ ...credentials, locale, newsletter: false }, challenge.token)
              : await login({ email: credentials.email, password: credentials.password }, challenge.token);
            verifyEmail = isSignUp && !user.emailVerified;
            if (verifyEmail) startOtpCooldown("verification", user.email);
            const guestIds = store.getState().wishlist;
            dispatch(signIn(user));
            try {
              dispatch(hydrateWishlist(await syncWishlist(guestIds)));
            } catch {
              // Keep the persisted guest list available for a retry on reload.
            }
          }
          router.push(`/${locale}/${verifyEmail ? "verify-email" : "account"}`);
        } catch (error) {
          if (isSignUp && !activation && error instanceof StoreError && error.details?.code === "EMAIL_TAKEN") {
            setEmailTaken(true);
            setSubmitError(storeErrorMessage(error, locale));
          } else if (error instanceof StoreError && error.status === 401) {
            setSubmitError(locale === "ar" ? "تحققي من البريد الإلكتروني وكلمة المرور." : "Check your email and password.");
          } else setSubmitError(storeErrorMessage(error, locale));
        } finally { challenge.reset(); setPending(false); }
      }}>
        <Logo centered />
        <h1 className="mb-6 text-center text-3xl font-bold">{isSignUp ? dictionary.auth.signUp : dictionary.auth.signIn}</h1>
        {submitError ? <p role="alert" className="mb-4 rounded-2xl bg-error-bg px-4 py-3 text-sm text-error">{submitError}</p> : null}
        {emailTaken && !activation && <button type="button" className="mb-4 text-sm font-bold text-green-900 underline" onClick={() => { setActivation(true); setSubmitError(""); setEmailTaken(false); challenge.reset(); }}>
          {locale === "ar" ? "تفعيل حساب التسوق بحسابي الحالي" : "Activate shopping with my existing account"}
        </button>}
        {activation && <p className="mb-4 text-sm text-muted">{locale === "ar" ? "أدخلي كلمة مرور حسابك الحالي لتفعيل التسوق." : "Enter your existing account password to activate shopping."}</p>}
        <div className="space-y-4" aria-live="polite">
          {isSignUp ? <Input id="name" name="name" label={dictionary.auth.name} autoComplete="name" error={errors.name} /> : null}
          <Input id="email" name="email" label={dictionary.auth.email} type="email" autoComplete="email" error={errors.email} />
          {isSignUp ? <Input id="phone" name="phone" label={dictionary.auth.phone} type="tel" autoComplete="tel" error={errors.phone} /> : null}
          <div className="relative">
            <Input key={String(activation)} id="password" name="password" label={dictionary.auth.password} type={showPassword ? "text" : "password"} autoComplete={isSignUp && !activation ? "new-password" : "current-password"} error={errors.password} />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute end-3 top-[38px] grid h-9 w-9 place-items-center" aria-label={showPassword ? "Hide password" : "Show password"}><Icon name={showPassword ? "close" : "eye"} className="h-4 w-4" /></button>
          </div>
          {isSignUp ? <>
            {!activation && <div className="relative"><Input id="confirm" name="confirm" label={dictionary.auth.confirm} type={showConfirm ? "text" : "password"} autoComplete="new-password" error={errors.confirm} /><button type="button" onClick={() => setShowConfirm((value) => !value)} className="absolute end-3 top-[38px] grid h-9 w-9 place-items-center" aria-label="Toggle confirm password"><Icon name={showConfirm ? "close" : "eye"} className="h-4 w-4" /></button></div>}
            <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" name="terms" aria-describedby={errors.terms ? "terms-error" : undefined} className="mt-1" /><span>{dictionary.auth.terms}</span></label>
            {errors.terms ? <p id="terms-error" role="alert" className="text-xs text-error">{errors.terms}</p> : null}
          </> : <div className="text-end"><Link href={`/${locale}/${mockMode ? "sign-in" : "forgot-password"}`} className="text-sm text-green-900 underline">{dictionary.auth.forgot}</Link></div>}
        </div>
        {challenge.enabled && <div className="mt-4"><Turnstile action={isSignUp ? "register" : "login"} locale={locale} challenge={challenge} /></div>}
        <Button type="submit" disabled={pending || !challenge.ready} className="mt-6 w-full">{activation ? (locale === "ar" ? "تفعيل التسوق" : "Activate shopping") : isSignUp ? dictionary.auth.signUp : dictionary.auth.signIn}</Button>
        {activation && <button type="button" className="mt-3 text-sm text-green-900 underline" onClick={() => { setActivation(false); setSubmitError(""); challenge.reset(); }}>{locale === "ar" ? "العودة للتسجيل" : "Back to registration"}</button>}
        <p className="mt-5 text-center text-sm text-muted">{isSignUp ? dictionary.auth.haveAccount : dictionary.auth.newHere} <Link href={`/${locale}/${isSignUp ? "sign-in" : "sign-up"}`} className="font-bold text-green-900 underline">{isSignUp ? dictionary.auth.signIn : dictionary.auth.signUp}</Link></p>
      </form>
    </div>
  );
}
