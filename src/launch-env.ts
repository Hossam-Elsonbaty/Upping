export function validateLaunchEnvironment(phase: string) {
  if (phase !== "phase-production-build" && phase !== "phase-production-server") return;
  if (process.env.NEXT_PUBLIC_MOCK_MODE === "1") throw new Error("Production storefront requires live API mode.");
  for (const name of ["API_URL", "NEXT_PUBLIC_SITE_URL", "PROXY_SHARED_SECRET", "REVALIDATE_SECRET", "MEDIA_URL", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"]) {
    if (!process.env[name]?.trim()) throw new Error("Missing production environment variable " + name);
  }
}
