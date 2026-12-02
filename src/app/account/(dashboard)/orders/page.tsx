import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Orders" };

export default async function Page() {
  await requireUser("/account/orders");
  return <EmptySection title="Orders" description="Your orders will appear here once online checkout opens." cta={{ label: "Browse products", href: "/products" }} />;
}
