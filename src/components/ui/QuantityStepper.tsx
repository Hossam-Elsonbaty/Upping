"use client";
import { Icon } from "./Icon";

export function QuantityStepper({ value, onChange, label }: { value: number; onChange: (value: number) => void; label: string }) {
  return <div className="inline-flex items-center rounded-full border border-border bg-white" role="group" aria-label={label}>
    <button type="button" className="grid h-11 w-11 place-items-center" aria-label={`${label} minus`} onClick={() => onChange(Math.max(1, value - 1))}><Icon name="minus" className="h-4 w-4" /></button>
    <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">{value}</span>
    <button type="button" className="grid h-11 w-11 place-items-center" aria-label={`${label} plus`} onClick={() => onChange(Math.min(3, value + 1))}><Icon name="plus" className="h-4 w-4" /></button>
  </div>;
}
