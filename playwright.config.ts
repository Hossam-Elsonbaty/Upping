import { defineConfig } from "@playwright/test";

const production = process.env.PLAYWRIGHT_PRODUCTION === "1";
const real = process.env.PLAYWRIGHT_REAL === "1";
const security = process.env.PLAYWRIGHT_S2 === "1";
const turnstile = process.env.PLAYWRIGHT_TURNSTILE === "1";
const baseURL = process.env.PLAYWRIGHT_BASE_URL || (production ? "http://localhost:3100" : "http://localhost:3000");

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: real ? "test-results/real-store" : "test-results/mock-store",
  testMatch: !real ? undefined : turnstile ? "store-turnstile.spec.ts" : security ? "store-security.spec.ts" : "store-api.spec.ts",
  testIgnore: real ? undefined : ["store-api.spec.ts", "store-security.spec.ts", "store-turnstile.spec.ts"],
  use: { baseURL, trace: "on-first-retry" },
  projects: [{ name: "edge", use: { browserName: "chromium", channel: "msedge", viewport: { width:390, height:844 } } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: production ? "npm run start -- --port 3100" : "npm run dev",
    env: { NEXT_PUBLIC_MOCK_MODE: real ? "0" : "1" },
    url: baseURL,
    reuseExistingServer: !production,
  },
});
