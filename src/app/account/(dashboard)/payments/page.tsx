import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Payment History" };

export default async function Page() {
  await requireUser("/account/payments");
  return <EmptySection title="Payment History" description="Your payments and receipts will appear here once online checkout opens." cta={{ label: "Browse products", href: "/products" }} />;
}
