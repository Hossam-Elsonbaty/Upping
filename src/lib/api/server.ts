import { cookies } from "next/headers";
import { privacyFindings } from "./privacy.mjs";
import { readStoreResponse, storePrefix } from "./client";

export async function customerCookie() {
  return (await cookies()).get("__Host-upping-customer");
}

export async function serverStore<T>(path: string, tags?: string[]) {
  const origin = process.env.API_URL;
  if (!origin) throw new Error("Set API_URL to the Upping API origin");
  const headers = new Headers();
  if (!tags) {
    const session = await customerCookie();
    if (session) headers.set("Cookie", `${session.name}=${session.value}`);
  }
  const response = await fetch(new URL(storePrefix + path, origin), {
    headers,
    ...(tags ? { next: { tags, revalidate: 60 } } : { cache: "no-store" }),
  });
  if (process.env.STORE_PRIVACY_AUDIT === "1" && response.headers.get("content-type")?.includes("json")) {
    const findings = privacyFindings(await response.clone().json(), path, 'GET', response.status);
    if (findings.length) throw new Error("Private fields in " + path + ": " + findings.slice(0, 3).join(", "));
  }
  return readStoreResponse<T>(response);
}
