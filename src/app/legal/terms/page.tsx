import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function Page() {
  return <ComingSoon title="Terms and Conditions" phase="Draft pending" />;
}
