import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Software Licenses" };

export default async function Page() {
  await requireUser("/account/licenses");
  return <EmptySection title="Software Licenses" description="Licence keys for purchased software will appear here." cta={{ label: "Browse products", href: "/products" }} />;
}
