import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthCard title="Choose a new password">
      {token ? <ResetForm token={token} /> : <p className="text-sm text-muted-foreground">This link is incomplete. <Link href="/account/forgot-password" className="text-brand underline">Request a new reset link</Link>.</p>}
    </AuthCard>
  );
}
