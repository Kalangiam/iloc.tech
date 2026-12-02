import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/auth-forms";
import { safeNext } from "@/server/auth/guards";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next, reset } = await searchParams;
  const target = safeNext(next);
  if (await getCurrentUser()) redirect(target);
  return (
    <AuthCard
      title="Sign in"
      description={reset ? "Your password was changed. Sign in with the new password." : "Access your purchases, courses and licences."}
      footer={<>New to iloc.tech? <Link href="/account/register" className="text-brand hover:underline">Create an account</Link></>}
    >
      <LoginForm next={next ? target : undefined} />
    </AuthCard>
  );
}
