export function Chip({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return <span className={`inline-flex min-h-8 items-center rounded-full px-3 text-xs ${active ? "bg-primary text-white" : "border border-border bg-white text-plum"}`}>{children}</span>;
}
