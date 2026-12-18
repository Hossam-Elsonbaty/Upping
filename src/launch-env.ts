export function validateLaunchEnvironment(phase: string) {
  if (phase !== "phase-production-build" && phase !== "phase-production-server") return;
  for (const name of ["NEXT_PUBLIC_MOCK_MODE", "NEXT_PUBLIC_USE_MOCKS"]) {
    const value = process.env[name]?.trim();
    if (value && value !== "0") throw new Error(name + " must be 0 in production");
  }
  const required = ["API_URL", "NEXT_PUBLIC_SITE_URL", "PROXY_SHARED_SECRET", "REVALIDATE_SECRET", "MEDIA_URL", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"];
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length) throw new Error("Missing production environment variables: " + missing.join(", "));
  for (const name of ["API_URL", "NEXT_PUBLIC_SITE_URL", "MEDIA_URL"]) {
    const url = new URL(process.env[name]!);
    if (url.protocol !== "https:") throw new Error(name + " must use HTTPS in production");
  }
}
