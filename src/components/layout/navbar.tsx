"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { mainNav } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { LinkButton } from "@/components/ui/link-button";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight" onClick={close}>
          {siteConfig.name.replace(".tech", "")}
          <span className="text-brand">.tech</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <div key={item.label} className="group relative">
              <Link
                href={item.href}
                className="flex items-center gap-1 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
              >
                {item.label}
                {item.children && <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />}
              </Link>
              {item.children && (
                <div className="invisible absolute left-0 top-full w-72 translate-y-1 pt-2 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <ul className="rounded-xl border border-border bg-popover p-2 shadow-card">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          className="block rounded-lg px-3 py-2 text-sm hover:bg-secondary focus-visible:bg-secondary"
                        >
                          <span className="font-medium">{c.label}</span>
                          {c.description && (
                            <span className="block text-xs text-muted-foreground">{c.description}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/products" aria-label="Search" className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
            <Search className="size-[18px]" />
          </Link>
          <Link href="/account/login" aria-label="Sign in" className="hidden rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground sm:block">
            <User className="size-[18px]" />
          </Link>
          <Link href="/cart" aria-label="Cart" className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
            <ShoppingBag className="size-[18px]" />
          </Link>
          <LinkButton href="/products" size="sm" className="ml-2 hidden h-9 px-4 sm:inline-flex">
            Get Started
          </LinkButton>
          <button
            type="button"
            className="ml-1 rounded-full p-2 text-foreground hover:bg-secondary lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Mobile"
        className={cn("max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background lg:hidden", !open && "hidden")}
      >
        <ul className="mx-auto max-w-6xl px-5 py-3">
          {mainNav.map((item) => (
            <li key={item.label} className="border-b border-border/60 last:border-0">
              {item.children ? (
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-base font-medium">
                    {item.label}
                    <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="pb-3 pl-3">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={close} className="block py-2 text-sm text-muted-foreground">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <Link href={item.href} onClick={close} className="block py-3 text-base font-medium">
                  {item.label}
                </Link>
              )}
            </li>
          ))}
          <li className="flex gap-3 py-4">
            <LinkButton href="/account/login" variant="outline" className="flex-1" onClick={close}>
              Sign in
            </LinkButton>
            <LinkButton href="/products" className="flex-1" onClick={close}>
              Get Started
            </LinkButton>
          </li>
        </ul>
      </nav>
    </header>
  );
}
