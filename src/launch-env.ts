export function validateLaunchEnvironment(phase: string) {
  if (phase !== "phase-production-build" && phase !== "phase-production-server") return;
  if (process.env.NEXT_PUBLIC_MOCK_MODE && process.env.NEXT_PUBLIC_MOCK_MODE !== "0") {
    throw new Error("NEXT_PUBLIC_MOCK_MODE must be 0 in production");
  }
  const required = ["API_URL", "NEXT_PUBLIC_SITE_URL", "PROXY_SHARED_SECRET", "REVALIDATE_SECRET", "MEDIA_URL", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"];
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length) throw new Error("Missing production environment variables: " + missing.join(", "));
  for (const name of ["API_URL", "NEXT_PUBLIC_SITE_URL", "MEDIA_URL"]) {
    if (new URL(process.env[name]!).protocol !== "https:") throw new Error(name + " must use HTTPS in production");
  }
}