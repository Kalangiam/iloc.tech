import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Support Requests" };

export default async function Page() {
  await requireUser("/account/support");
  return <EmptySection title="Support Requests" description="Support requests will be available here soon. For now, contact us directly." cta={{ label: "Contact us", href: "/contact" }} />;
}
