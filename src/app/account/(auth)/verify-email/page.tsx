import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { VerifyForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Verify email", robots: { index: false } };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthCard title="Verify your email" description="Confirm that this email address is yours.">
      {token ? <VerifyForm token={token} /> : <p className="text-sm text-muted-foreground">This link is incomplete. <Link href="/account" className="text-brand underline">Go to your account</Link> to request a new one.</p>}
    </AuthCard>
  );
}
