import type { Metadata } from "next";
import { ActionButton, ChangePasswordForm } from "@/components/auth/auth-forms";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const user = await requireUser("/account/settings");
  return (
    <div className="space-y-12">
      <h1 className="text-2xl font-semibold">Account settings</h1>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Email</h2>
        <p className="text-sm text-muted-foreground">{user.email} · {user.emailVerified ? "Verified" : "Not verified"}</p>
        {!user.emailVerified && <ActionButton kind="resend">Resend verification email</ActionButton>}
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Change password</h2>
        <ChangePasswordForm />
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Devices</h2>
        <p className="text-sm text-muted-foreground">Sign out everywhere except this device, for example if you lost a phone.</p>
        <ActionButton kind="signout-others">Sign out other devices</ActionButton>
      </section>
    </div>
  );
}
