"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/actions";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/question-bank", label: "Question Bank" },
  { href: "/new", label: "New interview" },
];

function isLinkActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
}

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-6 text-sm sm:flex">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={
            isLinkActive(pathname, link.href)
              ? "font-medium text-accent"
              : "text-muted transition-colors hover:text-ink"
          }
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function MobileNav({ email }: { email?: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Toggle menu"
        className="flex h-9 w-9 items-center justify-center rounded-md border border-line text-ink"
      >
        <span className="sr-only">Menu</span>
        {open ? (
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
            <path d="M2 2L16 16M16 2L2 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
            <path d="M2 4.5H16M2 9H16M2 13.5H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-0 top-[57px] z-30 border-b border-line bg-paper px-6 py-4 shadow-sm">
          <nav className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-md px-3 py-2.5 text-sm ${
                  isLinkActive(pathname, link.href)
                    ? "bg-accent/10 font-medium text-accent"
                    : "text-muted hover:bg-paper-raised hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 border-t border-line pt-3">
            {email && <p className="px-3 font-mono text-xs text-muted">{email}</p>}
            <form action={logout}>
              <button
                type="submit"
                className="mt-2 w-full rounded-md px-3 py-2.5 text-left text-sm text-muted hover:bg-paper-raised hover:text-ink"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
