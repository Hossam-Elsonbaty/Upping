export function Chip({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return <span className={`inline-flex min-h-9 items-center rounded-full px-4 text-sm ${active ? "bg-primary text-white" : "bg-blush text-plum"}`}>{children}</span>;
}
