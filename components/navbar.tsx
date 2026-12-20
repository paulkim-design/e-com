"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useAccountStore } from "@/store/account-store";
import { useMounted } from "@/lib/use-mounted";
import { TRIAL_DAYS } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

const links = [
  { href: "/products", label: "Datasets" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#newsletter", label: "Newsletter" },
];

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const mounted = useMounted();
  const account = useAccountStore((s) => s.account);
  const signedIn = useAccountStore((s) => s.signedIn);
  const member = mounted && signedIn && account;

  useEffect(() => setMobileOpen(false), [pathname]);

  const accountLinks = member ? (
    <Link
      href="/library"
      className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pr-4 pl-1 text-sm font-medium hover:bg-muted"
    >
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
        {account.name.charAt(0).toUpperCase()}
      </span>
      My library
    </Link>
  ) : (
    <>
      <Link href="/login" className="rounded-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
        Sign in
      </Link>
      <Link
        href="/subscribe?plan=professional"
        className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Start free trial
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-medium tracking-tight">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = link.href === pathname;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground",
                    active && "bg-muted text-foreground",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden min-w-[220px] items-center justify-end gap-2 md:flex">{mounted && accountLinks}</div>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-muted md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div id="mobile-nav" className="space-y-3 border-t border-border/60 px-4 py-3 md:hidden">
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block rounded-lg px-3 py-3 text-base hover:bg-muted">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 border-t pt-3">
            {member ? (
              <Link href="/library" className="flex-1 rounded-full border py-2.5 text-center text-sm font-medium">
                My library
              </Link>
            ) : (
              <>
                <Link href="/login" className="flex-1 rounded-full border py-2.5 text-center text-sm font-medium">
                  Sign in
                </Link>
                <Link
                  href="/subscribe?plan=professional"
                  className="flex-1 rounded-full bg-primary py-2.5 text-center text-sm font-medium text-primary-foreground"
                >
                  Try {TRIAL_DAYS} days free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
