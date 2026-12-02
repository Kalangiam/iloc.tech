import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "My Purchases" };

export default async function Page() {
  await requireUser("/account/purchases");
  return <EmptySection title="My Purchases" description="Software you purchase will be listed here once online checkout opens." cta={{ label: "Browse products", href: "/products" }} />;
}
