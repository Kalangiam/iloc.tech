import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "About Us" };

export default function Page() {
  return <ComingSoon title="About Us" phase="Phase 3" />;
}
