import { validateProductionMode } from "./launch-guards.mjs";
export function validateLaunchEnvironment(env = process.env) {
  if (env.NODE_ENV !== "production") return;
  validateProductionMode(env);
  const required = ["API_URL", "NEXT_PUBLIC_SITE_URL", "MEDIA_URL", "PROXY_SHARED_SECRET", "REVALIDATE_SECRET", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"];
  const missing = required.filter((name) => !env[name]?.trim());
  if (missing.length) throw new Error("Missing production environment variables: " + missing.join(", "));
  for (const name of ["API_URL", "NEXT_PUBLIC_SITE_URL", "MEDIA_URL"]) {
    const url = new URL(env[name]);
    if (url.protocol !== "https:") throw new Error(name + " must use HTTPS in production");
  }
}
