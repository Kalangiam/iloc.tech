import type { Metadata } from "next";
import { AccountNav } from "@/components/account/account-nav";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { logout } from "@/server/auth/actions";
import { staffRoles } from "@/lib/roles";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: { default: "My account", template: "%s | My account" }, robots: { index: false, follow: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  return (
    <Container className="grid gap-8 py-10 lg:grid-cols-[240px_1fr] lg:py-14">
      <aside className="space-y-4">
        <div className="px-3">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <AccountNav />
        {staffRoles.includes(user.role) && <Link href="/admin" className="block rounded-lg px-3 py-2 text-sm font-medium text-brand hover:bg-secondary/60">Admin panel</Link>}
        <form action={logout} className="px-3"><Button type="submit" variant="ghost" size="sm" className="-ml-2 text-muted-foreground">Sign out</Button></form>
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
