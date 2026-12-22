import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { resolveRevalidationTags } from "@/lib/api/cache-tags";

export async function POST(request: Request) {
  const secret = Buffer.from(process.env.REVALIDATE_SECRET || "");
  const authorization = request.headers.get("authorization") ?? "";
  const provided = Buffer.from(authorization.startsWith("Bearer ") ? authorization.slice(7) : "");
  if (!secret.length || secret.length !== provided.length || !timingSafeEqual(secret, provided)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const tags = resolveRevalidationTags(body?.tags);
  if (!tags) return Response.json({ error: "Provide supported tags" }, { status: 400 });
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true });
}
