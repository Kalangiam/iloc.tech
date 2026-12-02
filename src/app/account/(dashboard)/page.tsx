import Link from "next/link";
import { ArrowRight, MailWarning } from "lucide-react";
import { ActionButton } from "@/components/auth/auth-forms";
import { accountLinks } from "@/components/account/account-links";
import { requireUser } from "@/server/auth/guards";

export default async function AccountOverview() {
  const user = await requireUser("/account");
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Welcome, {user.name.split(" ")[0]}</h1>
        <p className="mt-2 text-muted-foreground">Your purchases, courses, licences and agents will appear here.</p>
      </div>
      {!user.emailVerified && (
        <div className="rounded-2xl border border-warning/40 bg-warning/10 p-5">
          <p className="flex items-center gap-2 font-medium"><MailWarning className="size-4" aria-hidden /> Verify your email address</p>
          <p className="mt-1 text-sm text-muted-foreground">Verification is required before you can make purchases.</p>
          <div className="mt-4"><ActionButton kind="resend">Resend verification email</ActionButton></div>
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {accountLinks.slice(1).map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="group flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-card transition-colors hover:border-foreground/20">
              <span className="flex items-center gap-3"><Icon className="size-5 text-brand" aria-hidden /><span className="font-medium">{label}</span></span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
