"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup, type AuthState } from "./actions";
import { Button } from "@/components/ui/Button";

const initialState: AuthState = {};

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signup, initialState);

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

        <h1 className="font-display mt-6 text-3xl tracking-tight text-ink">Create an account</h1>
        <p className="mt-1 text-sm text-muted">Start prepping for your next interview.</p>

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
              minLength={8}
              className="block w-full rounded-md border border-line bg-paper-raised px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
            />
          </div>

          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          {state?.message && <p className="text-sm text-success">{state.message}</p>}

          <Button type="submit" disabled={pending} className="mt-2 w-full">
            {pending ? "Creating account..." : "Sign up"}
          </Button>
        </form>

        <p className="mt-8 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-ink underline underline-offset-4">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
