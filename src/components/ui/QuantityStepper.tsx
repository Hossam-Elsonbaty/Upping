"use client";
import { Icon } from "./Icon";

export function QuantityStepper({ value, onChange, label, compact = false, max = 3 }: { value: number; onChange: (value: number) => void; label: string; compact?: boolean; max?: number }) {
  const control = compact ? "h-8 w-8" : "h-11 w-11";
  return <div className="inline-flex items-center rounded-full border border-border-input bg-white" role="group" aria-label={label}>
    <button type="button" className={`grid ${control} place-items-center`} aria-label={`${label} minus`} onClick={() => onChange(Math.max(1, value - 1))}><Icon name="minus" className="h-3.5 w-3.5" /></button>
    <span className={`text-center font-semibold ${compact ? "min-w-5 text-xs" : "min-w-8 text-sm"}`} aria-live="polite">{value}</span>
    <button type="button" className={`grid ${control} place-items-center`} aria-label={`${label} plus`} onClick={() => onChange(Math.min(max, value + 1))}><Icon name="plus" className="h-3.5 w-3.5" /></button>
  </div>;
}
