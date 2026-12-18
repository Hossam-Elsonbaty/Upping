import type { components } from "./store.generated";

export type StoreSchema<T extends keyof components["schemas"]> = components["schemas"][T];
export const mockMode = process.env.NEXT_PUBLIC_MOCK_MODE === "1";
export const storePrefix = "/api/store/v1";

export class StoreError extends Error {
  constructor(public status: number, public details?: StoreSchema<"ErrorEnvelope">["error"]) {
    super(details?.message ?? "Store request failed");
  }
}

export function queryString(query: Record<string, string | number | boolean | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return params.size ? `?${params}` : "";
}

export async function readStoreResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const envelope: StoreSchema<"ErrorEnvelope"> | null = await response.json().catch(() => null);
    throw new StoreError(response.status, envelope?.error);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export async function storeRequest<T>(path: string, options: {
  method?: string; body?: unknown; headers?: Record<string, string>; signal?: AbortSignal;
} = {}) {
  const { body, headers, ...request } = options;
  return readStoreResponse<T>(await fetch(storePrefix + path, {
    ...request,
    credentials: "same-origin",
    cache: "no-store",
    headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  }));
}
