import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { connectDb, hasDatabase } from "@/server/db/connect";
import { Session, User } from "@/server/db/models/auth";
import type { Role } from "@/lib/roles";

const prod = process.env.NODE_ENV === "production";
/** `__Host-` prefix forces Secure + Path=/ + no Domain in production. */
export const SESSION_COOKIE = prod ? "__Host-iloc_session" : "iloc_session";
const SESSION_DAYS = 30;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  emailVerified: boolean;
  sessionId: string;
};

export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/** Creates a revocable server-side session and sets the httpOnly cookie. */
export async function createSession(userId: string): Promise<void> {
  await connectDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const ua = (await headers()).get("user-agent")?.slice(0, 200);
  await Session.create({ userId, tokenHash: sha256(token), expiresAt, userAgent: ua });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: prod,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Current user from the session cookie, memoised per request. Null when signed out. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  if (!hasDatabase) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await connectDb();
  const s = await Session.findOne({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } }).lean();
  if (!s) return null;
  const u = await User.findById(s.userId).lean();
  if (!u || u.status !== "active") return null;
  return { id: String(u._id), email: u.email, name: u.name, role: u.role, emailVerified: Boolean(u.emailVerifiedAt), sessionId: String(s._id) };
});

export async function destroyCurrentSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token && hasDatabase) {
    await connectDb();
    await Session.deleteOne({ tokenHash: sha256(token) });
  }
  jar.delete(SESSION_COOKIE);
}

/** Revoke every session of a user, optionally keeping one (used after password change/reset). */
export async function revokeSessions(userId: string, exceptSessionId?: string): Promise<void> {
  await connectDb();
  await Session.deleteMany({ userId, ...(exceptSessionId && { _id: { $ne: exceptSessionId } }) });
}
