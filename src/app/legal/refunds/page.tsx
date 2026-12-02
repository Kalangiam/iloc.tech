import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Refund Policy" };

export default function Page() {
  return <ComingSoon title="Refund Policy" phase="Draft pending" />;
}
