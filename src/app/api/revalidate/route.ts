import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

const groups: Record<string, string[]> = {
  catalog: ["products", "categories", "offers"],
  content: ["banners", "announcements", "config"],
  products: ["products"], categories: ["categories"], offers: ["offers"],
  banners: ["banners"], announcements: ["announcements"], config: ["config"],
};

export async function POST(request: Request) {
  const secret = Buffer.from(process.env.REVALIDATE_SECRET || "");
  const authorization = request.headers.get("authorization") ?? "";
  const provided = Buffer.from(authorization.startsWith("Bearer ") ? authorization.slice(7) : "");
  if (!secret.length || secret.length !== provided.length || !timingSafeEqual(secret, provided)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const requested: unknown = body?.tags;
  if (!Array.isArray(requested) || !requested.length || requested.some((tag) => typeof tag !== "string" || !Object.hasOwn(groups, tag))) {
    return Response.json({ error: "Provide supported tags" }, { status: 400 });
  }
  const tags = new Set<string>(requested.flatMap((tag: string) => groups[tag]));
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true });
}
