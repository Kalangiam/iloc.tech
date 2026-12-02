"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, FolderTree, GraduationCap, History, Inbox, LayoutDashboard, MessageSquareQuote, Package, ReceiptText, Settings, Ticket, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, show: "all" },
  { href: "/admin/catalog?kind=product", label: "Products", icon: Package, show: "catalog" },
  { href: "/admin/catalog?kind=agent", label: "AI Agents", icon: Bot, show: "catalog" },
  { href: "/admin/catalog?kind=course", label: "Courses", icon: GraduationCap, show: "catalog" },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, show: "catalog" },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, show: "all" },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText, show: "orders" },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote, show: "reviews" },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket, show: "coupons" },
  { href: "/admin/settings", label: "Site settings", icon: Settings, show: "settings" },
  { href: "/admin/users", label: "Users", icon: Users, show: "users" },
  { href: "/admin/audit", label: "Audit log", icon: History, show: "audit" },
] as const;

export function AdminNav({ allowed }: { allowed: string[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
      {links.filter((l) => l.show === "all" || allowed.includes(l.show)).map(({ href, label, icon: Icon }) => {
        const base = href.split("?")[0];
        const active = base === "/admin" ? path === base : path.startsWith(base);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={cn("flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors",
              active ? "bg-secondary font-medium" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground")}>
            <Icon className="size-4" aria-hidden />{label}
          </Link>
        );
      })}
    </nav>
  );
}
