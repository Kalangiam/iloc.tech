import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { connectDb } from "@/server/db/connect";
import { RateLimit } from "@/server/db/models/auth";

/** Salted hash of the caller's IP. Raw IPs are never stored. (Vercel sets x-forwarded-for; behind other proxies configure it.) */
export async function clientIpHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${process.env.IP_HASH_SALT ?? ""}:${ip}`).digest("hex");
}

/**
 * Fixed-window counter in MongoDB (works across serverless instances).
 * Returns allowed=false once `limit` hits occur inside `windowMs`.
 */
export async function rateLimit(rawKey: string, limit: number, windowMs: number): Promise<{ allowed: boolean }> {
  await connectDb();
  const key = createHash("sha256").update(rawKey).digest("hex");
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  for (let attempt = 0; attempt < 2; attempt++) {
    const hit = await RateLimit.findOneAndUpdate({ key, resetAt: { $gt: now } }, { $inc: { count: 1 } }, { returnDocument: "after" });
    if (hit) return { allowed: hit.count <= limit };
    try {
      await RateLimit.findOneAndUpdate({ key }, { $set: { count: 1, resetAt } }, { upsert: true, returnDocument: "after" });
      return { allowed: true };
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e; // lost an upsert race; retry the increment
    }
  }
  return { allowed: false };
}
