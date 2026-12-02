import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Academy" };

export default function Page() {
  return <ComingSoon title="Academy" phase="Phase 3" />;
}
