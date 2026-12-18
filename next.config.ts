import { guardProductionFlags } from "./launch-guards.mjs";
import { validateLaunchEnvironment } from "./launch-env.mjs";
import { validateLaunchEnvironment } from "./src/launch-env";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

guardProductionFlags();
validateLaunchEnvironment();

const nextConfig = (phase: string): NextConfig => ({
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [50, 65, 75],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: `default-src 'self'; script-src 'self' 'unsafe-inline'${phase === PHASE_DEVELOPMENT_SERVER ? " 'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://images.unsplash.com; connect-src 'self'; font-src 'self' data:` },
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
