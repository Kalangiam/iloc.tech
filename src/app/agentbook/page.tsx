import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "AgentBook" };

export default function Page() {
  return <ComingSoon title="AgentBook" phase="Phase 3" />;
}
