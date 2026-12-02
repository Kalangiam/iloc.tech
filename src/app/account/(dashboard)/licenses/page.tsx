import type { Metadata } from "next";
import { AccessList } from "@/components/account/access-list";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Software Licenses" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser("/account/licenses");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Software Licenses</h1>
      <AccessList userId={user.id} kind="product" empty={<EmptySection title="" description="Access details for software you purchase will appear here." cta={{ label: "Browse products", href: "/products" }} />} />
    </div>
  );
}
