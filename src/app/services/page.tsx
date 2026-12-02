import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Services" };

export default function Page() {
  return <ComingSoon title="Services" phase="Phase 3" />;
}
