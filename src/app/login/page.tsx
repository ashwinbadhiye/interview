"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type AuthState } from "./actions";
import { Button } from "@/components/ui/Button";

const initialState: AuthState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="text-sm text-muted transition-colors hover:text-ink">
          ← Back to home
        </Link>

        <Link
          href="/"
          className="font-display mt-4 block text-lg tracking-tight text-ink"
        >
          InterviewPrep<span className="text-accent">AI</span>
        </Link>

        <h1 className="font-display mt-6 text-3xl tracking-tight text-ink">Log in</h1>
        <p className="mt-1 text-sm text-muted">Welcome back.</p>

        <form action={formAction} className="mt-8 flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">Email</label>
            <input
              type="email"
              name="email"
              required
              className="block w-full rounded-md border border-line bg-paper-raised px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">Password</label>
            <input
              type="password"
              name="password"
              required
              className="block w-full rounded-md border border-line bg-paper-raised px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
            />
          </div>

          {state?.error && <p className="text-sm text-danger">{state.error}</p>}

          <Button type="submit" disabled={pending} className="mt-2 w-full">
            {pending ? "Logging in..." : "Log in"}
          </Button>
        </form>

        <p className="mt-8 text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
