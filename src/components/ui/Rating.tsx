import { Icon } from "./Icon";

export function Rating({ value, count, locale }: { value: number; count: number; locale: "ar"|"en" }) {
  const label = `${value} out of 5, ${count} reviews`;
  return <div className="flex items-center gap-1 text-xs text-muted" aria-label={locale === "ar" ? `${value} من ٥، ${count} تقييم` : label}>
    <Icon name="star" className="h-3.5 w-3.5 fill-primary text-primary" />
    <span className="font-semibold text-plum">{value.toFixed(1)}</span>
    <span>({count.toLocaleString(locale)})</span>
  </div>;
}
