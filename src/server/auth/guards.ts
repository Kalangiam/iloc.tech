import "server-only";
import { notFound, redirect } from "next/navigation";
import type { Role } from "@/lib/roles";
import { can, type Permission } from "@/lib/permissions";
import { getCurrentUser, type SessionUser } from "./session";

/** Safe post-login redirect: same-site relative paths only (blocks open redirects like //evil.com). */
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  return next && /^\/(?!\/)[\w\-./?=&%]*$/.test(next) ? next : fallback;
}

/**
 * Call in EVERY page, action and data function that needs a user. Layout checks alone are not
 * enough: layouts do not re-run on client navigation.
 */
export async function requireUser(next?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/account/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  return user;
}

export async function requireRole(allowed: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!allowed.includes(user.role)) notFound(); // 404 rather than 403: do not reveal that the area exists
  return user;
}

/** Gate a page or action by named permission (see lib/permissions.ts). Non-permitted users get a 404. */
export async function requirePermission(p: Permission): Promise<SessionUser> {
  const user = await requireUser();
  if (!can(user.role, p)) notFound();
  return user;
}
