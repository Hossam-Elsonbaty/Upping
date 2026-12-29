export function Chip({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return <span className={`inline-flex min-h-8 items-center rounded-full px-3 text-xs ${active ? "border border-green-900 bg-green-100 text-green-900" : "border border-border-input bg-white text-green-900"}`}>{children}</span>;
}
