import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <ComingSoon title="Products" phase="Phase 3" />;
}
