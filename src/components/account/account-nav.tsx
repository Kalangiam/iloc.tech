"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, CreditCard, GraduationCap, KeyRound, LayoutDashboard, LifeBuoy, Package, Receipt, Settings, User } from "lucide-react";
import { cn } from "@/lib/utils";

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

export function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Account" className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
      {accountLinks.map(({ href, label, icon: Icon }) => {
        const active = href === "/account" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors",
              active ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
