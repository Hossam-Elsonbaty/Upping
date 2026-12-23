import { isStagingEnvironment } from "./src/lib/app-env";
import { validateLaunchEnvironment } from "./src/launch-env";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";


const media = process.env.MEDIA_URL ? new URL(process.env.MEDIA_URL) : null;
const api = process.env.API_URL ? new URL(process.env.API_URL).origin : null;

const turnstile = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() && process.env.NEXT_PUBLIC_MOCK_MODE !== "1"
  ? " https://challenges.cloudflare.com"
  : "";

const nextConfig = (phase: string): NextConfig => ({
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  async rewrites() {
    return api && process.env.NEXT_PUBLIC_MOCK_MODE !== "1"
      ? [{ source: "/api/store/v1/:path*", destination: api + "/api/store/v1/:path*" }]
      : [];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [50, 65, 75],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      ...(media ? [new URL(media.origin + "/**")] : []),
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...(isStagingEnvironment() ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: `default-src 'self'; script-src 'self' 'unsafe-inline'${phase === PHASE_DEVELOPMENT_SERVER ? " 'unsafe-eval'" : ""}${turnstile}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://images.unsplash.com${media ? " " + media.origin : ""}; connect-src 'self'${turnstile};${turnstile ? ` frame-src${turnstile};` : ""} font-src 'self' data:` },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
});

export default function configure(phase: string) {
  validateLaunchEnvironment(phase);
  return nextConfig(phase);
}
