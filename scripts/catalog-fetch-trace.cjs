/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS preload. */
// Diagnostic preload for counting server-side API fetches in a local Next process.
const { channel } = require("node:diagnostics_channel");
const { appendFileSync } = require("node:fs");
if (process.env.STORE_FETCH_TRACE_FILE && process.env.API_URL) {
  const origin = new URL(process.env.API_URL).origin;
  channel("undici:request:create").subscribe(({ request }) => {
    if (String(request.origin) !== origin) return;
    const path = new URL(request.path, origin).pathname;
    if (!path.startsWith("/api/store/v1/")) return;
    appendFileSync(process.env.STORE_FETCH_TRACE_FILE, JSON.stringify({ at: Date.now(), method: request.method, path }) + "\n");
  });
}
