import type { ButtonHTMLAttributes } from "react";

export function Button({ className = "", variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary"|"secondary"|"ghost" }) {
  const styles = {
    primary: "bg-primary text-white hover:bg-primary-dark",
    secondary: "border border-primary text-primary bg-transparent hover:bg-blush-light",
    ghost: "text-primary hover:bg-blush-light",
  };
  return <button className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition ${styles[variant]} ${className}`} {...props} />;
}
