import { defineConfig } from "@playwright/test";

const production = process.env.PLAYWRIGHT_PRODUCTION === "1";
const baseURL = production ? "http://localhost:3100" : "http://localhost:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, trace: "on-first-retry" },
  projects: [{ name: "edge", use: { browserName: "chromium", channel: "msedge", viewport: { width:390, height:844 } } }],
  webServer: {
    command: production ? "npm run start -- --port 3100" : "npm run dev",
    url: baseURL,
    reuseExistingServer: !production,
  },
});
