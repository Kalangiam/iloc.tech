"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormAction } from "@/components/forms/use-form-action";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, invalid } from "@/components/forms/field";
import {
  changePassword,
  login,
  register,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  signOutOtherDevices,
  updateProfile,
  verifyEmail,
} from "@/server/auth/actions";
import type { ActionState } from "@/lib/validation/auth";

const initial: ActionState = { ok: false };

function Notice({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return state.ok ? (
    <p role="status" className="flex items-start gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm text-success"><CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />{state.message}</p>
  ) : (
    <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.message}</p>
  );
}

const submitCls = "h-11 w-full rounded-full";

export function LoginForm({ next }: { next?: string }) {
  const { state: s, onSubmit, pending } = useFormAction(login, initial);
  const e = s.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <Notice state={s} />
      <Field id="email" label="Email" error={e.email}><Input id="email" name="email" type="email" autoComplete="email" required {...invalid("email", e.email)} /></Field>
      <Field id="password" label="Password" error={e.password}><Input id="password" name="password" type="password" autoComplete="current-password" required {...invalid("password", e.password)} /></Field>
      <div className="text-right text-sm"><Link href="/account/forgot-password" className="text-brand hover:underline">Forgot password?</Link></div>
      <Button type="submit" disabled={pending} className={submitCls}>{pending ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}

export function RegisterForm() {
  const { state: s, onSubmit, pending } = useFormAction(register, initial);
  const e = s.fieldErrors ?? {};
  if (s.ok) return <Notice state={s} />;
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Notice state={s} />
      <Field id="name" label="Full name" error={e.name}><Input id="name" name="name" autoComplete="name" required {...invalid("name", e.name)} /></Field>
      <Field id="email" label="Email" error={e.email}><Input id="email" name="email" type="email" autoComplete="email" required {...invalid("email", e.email)} /></Field>
      <Field id="password" label="Password" error={e.password} hint="At least 10 characters."><Input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} {...invalid("password", e.password)} /></Field>
      <Button type="submit" disabled={pending} className={submitCls}>{pending ? "Creating account…" : "Create account"}</Button>
      <p className="text-center text-xs text-muted-foreground">By creating an account you agree to our <Link href="/legal/terms" className="underline">Terms</Link> and <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.</p>
    </form>
  );
}

export function ForgotForm() {
  const { state: s, onSubmit, pending } = useFormAction(requestPasswordReset, initial);
  const e = s.fieldErrors ?? {};
  if (s.ok) return <Notice state={s} />;
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Notice state={s} />
      <Field id="email" label="Email" error={e.email}><Input id="email" name="email" type="email" autoComplete="email" required {...invalid("email", e.email)} /></Field>
      <Button type="submit" disabled={pending} className={submitCls}>{pending ? "Sending…" : "Send reset link"}</Button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const { state: s, onSubmit, pending } = useFormAction(resetPassword, initial);
  const e = s.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <Notice state={s} />
      <Field id="password" label="New password" error={e.password} hint="At least 10 characters."><Input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} {...invalid("password", e.password)} /></Field>
      <Button type="submit" disabled={pending} className={submitCls}>{pending ? "Saving…" : "Set new password"}</Button>
    </form>
  );
}

/** Verification needs a deliberate click: email scanners that pre-fetch links must not consume the token. */
export function VerifyForm({ token }: { token: string }) {
  const { state: s, onSubmit, pending } = useFormAction(verifyEmail, initial);
  if (s.ok) return (<><Notice state={s} /><Link href="/account" className="mt-4 inline-block text-sm text-brand hover:underline">Go to your account</Link></>);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Notice state={s} />
      <Button type="submit" disabled={pending} className={submitCls}>{pending ? "Verifying…" : "Verify my email"}</Button>
    </form>
  );
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const { state: s, onSubmit, pending } = useFormAction(updateProfile, initial);
  const e = s.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-4" noValidate>
      <Notice state={s} />
      <Field id="name" label="Full name" error={e.name}><Input id="name" name="name" defaultValue={name} autoComplete="name" required {...invalid("name", e.name)} /></Field>
      <Field id="email" label="Email" hint="Email changes are not available yet."><Input id="email" value={email} disabled readOnly /></Field>
      <Button type="submit" disabled={pending} className="h-10 rounded-full px-6">{pending ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}

export function ChangePasswordForm() {
  const { state: s, onSubmit, pending } = useFormAction(changePassword, initial);
  const e = s.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-4" noValidate>
      <Notice state={s} />
      <Field id="currentPassword" label="Current password" error={e.currentPassword}><Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required {...invalid("currentPassword", e.currentPassword)} /></Field>
      <Field id="newPassword" label="New password" error={e.newPassword} hint="At least 10 characters."><Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" required minLength={10} {...invalid("newPassword", e.newPassword)} /></Field>
      <Button type="submit" disabled={pending} className="h-10 rounded-full px-6">{pending ? "Updating…" : "Change password"}</Button>
    </form>
  );
}

/** One-click account actions that return a message (resend verification, revoke other sessions). */
export function ActionButton({ kind, children }: { kind: "resend" | "signout-others"; children: React.ReactNode }) {
  const run = kind === "resend" ? resendVerification : signOutOtherDevices;
  const [s, action, pending] = useActionState(async () => run(), initial);
  return (
    <form action={action} className="space-y-3">
      <Notice state={s} />
      <Button type="submit" variant="outline" disabled={pending} className="h-10 rounded-full px-5">{pending ? "Working…" : children}</Button>
    </form>
  );
}
