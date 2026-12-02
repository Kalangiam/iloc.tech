import { Bot, CreditCard, GraduationCap, KeyRound, LayoutDashboard, LifeBuoy, Package, Receipt, Settings, User } from "lucide-react";

export const accountLinks = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/purchases", label: "My Purchases", icon: Package },
  { href: "/account/licenses", label: "Software Licenses", icon: KeyRound },
  { href: "/account/courses", label: "My Courses", icon: GraduationCap },
  { href: "/account/agents", label: "My AI Agents", icon: Bot },
  { href: "/account/orders", label: "Orders", icon: Receipt },
  { href: "/account/payments", label: "Payment History", icon: CreditCard },
  { href: "/account/support", label: "Support Requests", icon: LifeBuoy },
  { href: "/account/profile", label: "Profile", icon: User },
  { href: "/account/settings", label: "Account Settings", icon: Settings },
];
