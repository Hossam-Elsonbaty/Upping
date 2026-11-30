import type { InputHTMLAttributes } from "react";

export function Input({ label, error, className = "", id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return <label className="block" htmlFor={id}>
    <span className="mb-2 block text-sm font-semibold text-plum">{label}</span>
    <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={`min-h-12 w-full rounded-2xl border border-border bg-white px-4 text-sm text-plum placeholder:text-muted focus:border-primary ${className}`} {...props} />
    {error ? <span id={`${id}-error`} className="mt-1 block text-xs text-red-700" role="alert">{error}</span> : null}
  </label>;
}
