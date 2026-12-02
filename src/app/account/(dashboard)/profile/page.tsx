import type { Metadata } from "next";
import { ProfileForm } from "@/components/auth/auth-forms";
import { requireUser } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <ProfileForm name={user.name} email={user.email} />
    </div>
  );
}
