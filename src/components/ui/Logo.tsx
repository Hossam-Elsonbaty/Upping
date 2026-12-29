type LogoProps = {
  variant?: "green" | "beige" | "gold";
  centered?: boolean;
};

// TODO: Replace the lossless raster exports when the original SVG is available.
export function Logo({ variant = "green", centered = false }: LogoProps) {
  const base = `/brand/${variant}`;
  return (
    <picture dir="ltr" className={centered ? "mx-auto mb-4 block w-24" : "block w-24"}>
      <source type="image/webp" srcSet={`${base}-360.webp 1x, ${base}-720.webp 2x`} />
      <img src={`${base}-360.png`} srcSet={`${base}-360.png 1x, ${base}-720.png 2x`}
        loading={variant === "beige" ? "lazy" : "eager"} alt="Upping" width={96} height={43} className="h-auto w-full" />
    </picture>
  );
}
