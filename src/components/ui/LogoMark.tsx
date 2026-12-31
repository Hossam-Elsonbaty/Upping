import { logoPaths } from "./logo-paths";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="560 308 108 134" fill="currentColor"
      role="img" aria-label="Upping" style={{ direction: "ltr" }} className={className}>
      <path d={logoPaths[2]} />
    </svg>
  );
}
