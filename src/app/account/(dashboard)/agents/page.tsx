import type { Metadata } from "next";
import { AccessList } from "@/components/account/access-list";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "My AI Agents" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser("/account/agents");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">My AI Agents</h1>
      <AccessList userId={user.id} kind="agent" empty={<EmptySection title="" description="AI agents you subscribe to will appear here." cta={{ label: "Explore AgentBook", href: "/agentbook" }} />} />
    </div>
  );
}
