import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/auth-forms";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/account");
  return (
    <AuthCard title="Create your account" description="One account for software licences, courses and AI agents."
      footer={<>Already registered? <Link href="/account/login" className="text-brand hover:underline">Sign in</Link></>}>
      <RegisterForm />
    </AuthCard>
  );
}
