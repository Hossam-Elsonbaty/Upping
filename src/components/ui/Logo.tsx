import { logoPaths } from "./logo-paths";

type LogoProps = {
  variant?: "green" | "beige" | "gold";
  centered?: boolean;
};

export function Logo({ variant = "green", centered = false }: LogoProps) {
  const color = { green: "text-green-900", beige: "text-sand-100", gold: "text-gold-500" }[variant];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="64 308 896 408" fill="currentColor"
      role="img" aria-label="Upping" style={{ direction: "ltr" }}
      className={`block h-auto w-24 shrink-0 ${color} ${centered ? "mx-auto mb-4" : ""}`}>
      {logoPaths.map((d, index) => <path key={index} d={d} />)}
    </svg>
  );
}
