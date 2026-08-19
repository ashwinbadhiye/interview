import Link from "next/link";
import { logout } from "@/app/actions";
import { NavLinks, MobileNav } from "./NavLinks";

export function TopNav({ email }: { email?: string | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="font-display text-lg tracking-tight text-ink">
            InterviewPrep<span className="text-accent">AI</span>
          </Link>
          <NavLinks />
        </div>

        <div className="hidden items-center gap-4 sm:flex">
          {email && <span className="font-mono text-xs text-muted">{email}</span>}
          <form action={logout}>
            <button
              type="submit"
              className="text-sm text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink cursor-pointer"
            >
              Log out
            </button>
          </form>
        </div>

        <MobileNav email={email} />
      </div>
    </header>
  );
}
