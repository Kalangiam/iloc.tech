import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "My AI Agents" };

export default async function Page() {
  await requireUser("/account/agents");
  return <EmptySection title="My AI Agents" description="AI agents you subscribe to will appear here." cta={{ label: "Explore AgentBook", href: "/agentbook" }} />;
}
