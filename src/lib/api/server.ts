import { cookies } from "next/headers";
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
  return readStoreResponse<T>(await fetch(new URL(storePrefix + path, origin), {
    headers,
    ...(tags ? { next: { tags, revalidate: 60 } } : { cache: "no-store" }),
  }));
}
