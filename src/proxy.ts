import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete("x-upping-proxy-secret");
  // Vercel replaces this header at ingress. Strip it for local/self-hosted runs.
  const ip = process.env.VERCEL === "1" ? headers.get("x-vercel-forwarded-for") : null;
  headers.delete("x-forwarded-for");
  const secret = process.env.PROXY_SHARED_SECRET;
  if (secret) {
    headers.set("x-upping-proxy-secret", secret);
    if (ip && !ip.includes(",")) headers.set("x-forwarded-for", ip.trim());
  }
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/api/store/v1/:path*" };
