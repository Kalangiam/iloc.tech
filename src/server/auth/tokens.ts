import "server-only";
import { randomBytes } from "node:crypto";
import { connectDb } from "@/server/db/connect";
import { AuthToken } from "@/server/db/models/auth";
import { sha256 } from "./session";

export type TokenType = "verify_email" | "reset_password";
const TTL_MS: Record<TokenType, number> = { verify_email: 24 * 3_600_000, reset_password: 3_600_000 };

/** Issues a single-use token. Only its hash is stored; the raw value goes into the emailed link. */
export async function issueToken(userId: string, type: TokenType): Promise<string> {
  await connectDb();
  // Invalidate earlier unused tokens of the same type so only the newest link works.
  await AuthToken.deleteMany({ userId, type, usedAt: { $exists: false } });
  const raw = randomBytes(32).toString("base64url");
  await AuthToken.create({ userId, type, tokenHash: sha256(raw), expiresAt: new Date(Date.now() + TTL_MS[type]) });
  return raw;
}

/** Atomically consumes a token: valid, unexpired and unused, exactly once. Returns the user id or null. */
export async function consumeToken(raw: string, type: TokenType): Promise<string | null> {
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(raw)) return null;
  await connectDb();
  const t = await AuthToken.findOneAndUpdate(
    { tokenHash: sha256(raw), type, usedAt: { $exists: false }, expiresAt: { $gt: new Date() } },
    { $set: { usedAt: new Date() } },
  );
  return t ? String(t.userId) : null;
}
