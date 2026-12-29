import type { ButtonHTMLAttributes } from "react";

export function Button({ className = "", variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary"|"secondary"|"ghost" }) {
  const styles = {
    primary: "bg-green-900 text-sand-100 hover:bg-green-800",
    secondary: "border border-green-900 text-green-900 bg-transparent hover:bg-green-50",
    ghost: "text-green-900 hover:bg-green-50",
  };
  return <button className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition ${styles[variant]} ${className}`} {...props} />;
}
