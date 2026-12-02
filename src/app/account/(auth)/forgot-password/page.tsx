import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ForgotForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthCard title="Reset your password" description="Enter your email and we will send you a reset link."
      footer={<Link href="/account/login" className="text-brand hover:underline">Back to sign in</Link>}>
      <ForgotForm />
    </AuthCard>
  );
}
