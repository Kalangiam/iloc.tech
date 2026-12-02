import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { requirePermission } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { SiteSettings } from "@/server/db/models/site";
import { getSiteSettings } from "@/server/site/settings";

export const metadata: Metadata = { title: "Site settings" };

export default async function SettingsAdmin() {
  await requirePermission("settings:write");
  // Show what is actually stored (not code defaults) so saving never silently copies defaults into the DB.
  await connectDb();
  const stored = await SiteSettings.findOne({ key: "main" }).lean();
  const s = await getSiteSettings();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Site settings</h1>
      <SettingsForm
        d={{
          contact: { email: stored?.contact?.email ?? "", phone: stored?.contact?.phone ?? "", address: stored?.contact?.address ?? "" },
          social: {
            linkedin: stored?.social?.linkedin ?? "", instagram: stored?.social?.instagram ?? "", youtube: stored?.social?.youtube ?? "",
            x: stored?.social?.x ?? "", github: stored?.social?.github ?? "",
          },
          homepage: { heroHeadline: stored?.homepage?.heroHeadline ?? "", heroText: stored?.homepage?.heroText ?? "", ctaHeadline: stored?.homepage?.ctaHeadline ?? "" },
          founders: s.founders.map((f) => ({ name: f.name, role: f.role, bio: f.bio ?? "", photoUrl: f.photoUrl ?? "" })),
        }}
      />
    </div>
  );
}
