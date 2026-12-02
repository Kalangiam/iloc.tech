import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Cart" };

export default function Page() {
  return <ComingSoon title="Cart" phase="Phase 6" />;
}
