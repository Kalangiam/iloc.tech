import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "My Courses" };

export default async function Page() {
  await requireUser("/account/courses");
  return <EmptySection title="My Courses" description="Courses you enrol in, with progress and live class links, will appear here." cta={{ label: "Browse courses", href: "/academy" }} />;
}
