"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDispatch } from "react-redux";
import type { Locale } from "@/lib/i18n/config";
import { signIn } from "@/store/authSlice";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Dictionary } from "@/lib/i18n/getDictionary";

export function AuthCard({ locale, dictionary, mode }: { locale: Locale; dictionary: Dictionary; mode: "sign-in"|"sign-up" }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const isSignUp = mode === "sign-up";

  return (
    <div className="container-shell flex min-h-[70vh] items-center justify-center py-12">
      <form className="w-full max-w-[440px] rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-8" onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        dispatch(signIn({ name: String(data.get("name") || "Nour Ahmed"), email: String(data.get("email") || "nour@example.com") }));
        router.push(`/${locale}/account`);
      }}>
        <h1 className="mb-6 text-center text-3xl font-bold">{isSignUp ? dictionary.auth.signUp : dictionary.auth.signIn}</h1>
        <div className="space-y-4">
          {isSignUp ? <Input id="name" name="name" label={dictionary.auth.name} autoComplete="name" required /> : null}
          <Input id="email" name="email" label={dictionary.auth.email} type="email" autoComplete="email" required />
          {isSignUp ? <Input id="phone" name="phone" label={dictionary.auth.phone} type="tel" autoComplete="tel" required /> : null}
          <div className="relative"><Input id="password" name="password" label={dictionary.auth.password} type={showPassword ? "text" : "password"} autoComplete={isSignUp ? "new-password" : "current-password"} required /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute end-3 top-[38px] grid h-9 w-9 place-items-center" aria-label={showPassword ? "Hide password" : "Show password"}><Icon name={showPassword ? "close" : "eye"} className="h-4 w-4" /></button></div>
          {isSignUp ? <><Input id="confirm" name="confirm" label={dictionary.auth.confirm} type="password" autoComplete="new-password" required /><label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" required className="mt-1" />{dictionary.auth.terms}</label></> : <div className="text-end"><Link href={`/${locale}/sign-in`} className="text-sm text-primary underline">{dictionary.auth.forgot}</Link></div>}
        </div>
        <Button type="submit" className="mt-6 w-full">{isSignUp ? dictionary.auth.signUp : dictionary.auth.signIn}</Button>
        <p className="mt-5 text-center text-sm text-muted">{isSignUp ? dictionary.auth.haveAccount : dictionary.auth.newHere} <Link href={`/${locale}/${isSignUp ? "sign-in" : "sign-up"}`} className="font-bold text-primary underline">{isSignUp ? dictionary.auth.signIn : dictionary.auth.signUp}</Link></p>
      </form>
    </div>
  );
}
