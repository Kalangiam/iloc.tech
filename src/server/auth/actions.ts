"use server";

import { redirect } from "next/navigation";
import { connectDb, hasDatabase } from "@/server/db/connect";
import { User } from "@/server/db/models/auth";
import { hashPassword, verifyPassword, burnPasswordCheck } from "./password";
import { createSession, destroyCurrentSession, getCurrentUser, revokeSessions } from "./session";
import { consumeToken, issueToken } from "./tokens";
import { requireUser, safeNext } from "./guards";
import { mails, sendMail } from "@/server/mail/mailer";
import { clientIpHash, rateLimit } from "@/server/security/rate-limit";
import { audit } from "@/server/security/audit";
import {
  changePasswordSchema,
  fieldErrorsFrom,
  forgotSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetSchema,
  type ActionState,
} from "@/lib/validation/auth";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");
const unavailable: ActionState = { ok: false, message: "Accounts are temporarily unavailable. Please try again later." };
const tooMany: ActionState = { ok: false, message: "Too many attempts. Please wait a few minutes and try again." };
const MIN = 60_000;

/**
 * Registration never reveals whether an email is already registered: the response is identical,
 * and existing owners get an informational email instead. Role is always "customer" (never from input).
 */
export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  if (!hasDatabase) return unavailable;
  const parsed = registerSchema.safeParse({ name: text(form, "name"), email: text(form, "email"), password: text(form, "password") });
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  const { name, email, password } = parsed.data;
  if (password.toLowerCase().includes(email.split("@")[0]) && email.split("@")[0].length >= 4)
    return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: { password: "Do not include your email name in your password" } };

  const ip = await clientIpHash();
  if (!(await rateLimit(`register:${ip}`, 5, 60 * MIN)).allowed) return tooMany;

  await connectDb();
  const existing = await User.findOne({ email });
  if (existing) {
    await sendMail(mails.alreadyRegistered(email, existing.name));
  } else {
    try {
      const user = await User.create({ name, email, passwordHash: await hashPassword(password) });
      await sendMail(mails.verifyEmail(email, name, await issueToken(String(user._id), "verify_email")));
      await audit({ action: "auth.register", actorId: String(user._id), ipHash: ip });
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e; // concurrent duplicate: treat as existing
    }
  }
  return { ok: true, message: "Check your email to verify your address, then sign in." };
}

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  if (!hasDatabase) return unavailable;
  const parsed = loginSchema.safeParse({ email: text(form, "email"), password: text(form, "password") });
  if (!parsed.success) return { ok: false, message: "Enter your email and password.", fieldErrors: fieldErrorsFrom(parsed.error) };
  const { email, password } = parsed.data;

  const ip = await clientIpHash();
  if (!(await rateLimit(`login:${ip}:${email}`, 10, 15 * MIN)).allowed) return tooMany;

  await connectDb();
  const user = await User.findOne({ email }).select("+passwordHash");
  const valid = user ? await verifyPassword(password, user.passwordHash) : (await burnPasswordCheck(password), false);
  if (!user || !valid || user.status !== "active") {
    await audit({ action: "auth.login_failed", ipHash: ip, meta: { known: Boolean(user) } });
    return { ok: false, message: "Invalid email or password." };
  }
  await createSession(String(user._id));
  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
  await audit({ action: "auth.login", actorId: String(user._id), ipHash: ip });
  redirect(safeNext(text(form, "next")));
}

export async function logout(): Promise<void> {
  const user = await getCurrentUser();
  await destroyCurrentSession();
  if (user) await audit({ action: "auth.logout", actorId: user.id });
  redirect("/");
}

/** Always answers the same way so it cannot be used to discover registered emails. */
export async function requestPasswordReset(_: ActionState, form: FormData): Promise<ActionState> {
  if (!hasDatabase) return unavailable;
  const parsed = forgotSchema.safeParse({ email: text(form, "email") });
  if (!parsed.success) return { ok: false, message: "Enter a valid email address.", fieldErrors: fieldErrorsFrom(parsed.error) };
  const ip = await clientIpHash();
  if (!(await rateLimit(`forgot:${ip}`, 5, 60 * MIN)).allowed) return tooMany;
  await connectDb();
  const user = await User.findOne({ email: parsed.data.email, status: "active" });
  if (user) {
    await sendMail(mails.resetPassword(user.email, user.name, await issueToken(String(user._id), "reset_password")));
    await audit({ action: "auth.reset_requested", actorId: String(user._id), ipHash: ip });
  }
  return { ok: true, message: "If an account exists for that email, a reset link is on its way." };
}

export async function resetPassword(_: ActionState, form: FormData): Promise<ActionState> {
  if (!hasDatabase) return unavailable;
  const parsed = resetSchema.safeParse({ token: text(form, "token"), password: text(form, "password") });
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  const ip = await clientIpHash();
  if (!(await rateLimit(`reset:${ip}`, 10, 60 * MIN)).allowed) return tooMany;
  const userId = await consumeToken(parsed.data.token, "reset_password");
  if (!userId) return { ok: false, message: "This reset link is invalid or has expired. Request a new one." };
  await connectDb();
  await User.updateOne({ _id: userId }, { passwordHash: await hashPassword(parsed.data.password) });
  await revokeSessions(userId); // sign out everywhere
  await audit({ action: "auth.password_reset", actorId: userId, ipHash: ip });
  redirect("/account/login?reset=1");
}

export async function verifyEmail(_: ActionState, form: FormData): Promise<ActionState> {
  if (!hasDatabase) return unavailable;
  const userId = await consumeToken(text(form, "token"), "verify_email");
  if (!userId) return { ok: false, message: "This verification link is invalid or has expired. Sign in to request a new one." };
  await connectDb();
  await User.updateOne({ _id: userId }, { emailVerifiedAt: new Date() });
  await audit({ action: "auth.email_verified", actorId: userId });
  return { ok: true, message: "Your email address is verified." };
}

export async function resendVerification(): Promise<ActionState> {
  const user = await requireUser("/account");
  if (user.emailVerified) return { ok: true, message: "Your email is already verified." };
  if (!(await rateLimit(`resend:${user.id}`, 3, 60 * MIN)).allowed) return tooMany;
  const { delivered } = await sendMail(mails.verifyEmail(user.email, user.name, await issueToken(user.id, "verify_email")));
  return delivered
    ? { ok: true, message: "Verification email sent." }
    : { ok: false, message: "We could not send the email right now. Email delivery may not be configured yet." };
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser("/account/profile");
  const parsed = profileSchema.safeParse({ name: text(form, "name") });
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  await connectDb();
  await User.updateOne({ _id: user.id }, { name: parsed.data.name }); // only whitelisted field; never role/email/status
  await audit({ action: "account.profile_updated", actorId: user.id });
  return { ok: true, message: "Profile updated." };
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser("/account/settings");
  const parsed = changePasswordSchema.safeParse({ currentPassword: text(form, "currentPassword"), newPassword: text(form, "newPassword") });
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  if (!(await rateLimit(`chpw:${user.id}`, 5, 15 * MIN)).allowed) return tooMany;
  await connectDb();
  const row = await User.findById(user.id).select("+passwordHash");
  if (!row || !(await verifyPassword(parsed.data.currentPassword, row.passwordHash)))
    return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: { currentPassword: "Current password is incorrect" } };
  await User.updateOne({ _id: user.id }, { passwordHash: await hashPassword(parsed.data.newPassword) });
  await revokeSessions(user.id, user.sessionId); // keep this device signed in, sign out the rest
  await audit({ action: "auth.password_changed", actorId: user.id });
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

export async function signOutOtherDevices(): Promise<ActionState> {
  const user = await requireUser("/account/settings");
  await revokeSessions(user.id, user.sessionId);
  await audit({ action: "auth.sessions_revoked", actorId: user.id });
  return { ok: true, message: "Signed out of all other devices." };
}
