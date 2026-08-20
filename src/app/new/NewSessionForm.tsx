"use client";

import { useActionState } from "react";
import { createInterviewSession, type NewSessionState } from "./actions";
import { TopNav } from "@/components/TopNav";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const initialState: NewSessionState = {};

export function NewSessionForm({ email }: { email?: string | null }) {
  const [state, formAction, pending] = useActionState(createInterviewSession, initialState);

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav email={email} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
          New mock interview
        </h1>
        <p className="mt-2 text-sm text-muted">
          Upload your resume, optionally paste a job description, and get a tailored mock
          interview question set.
        </p>

        <Card className="mt-8 max-w-2xl p-6">
          <form action={formAction} className="flex flex-col gap-6">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Resume (PDF or .txt)
              </label>
              <input
                type="file"
                name="resume"
                accept=".pdf,.txt"
                required
                className="block w-full text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-medium file:text-accent-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Job description (optional)
              </label>
              <textarea
                name="jdText"
                rows={6}
                maxLength={20000}
                placeholder="Paste the job description here to tailor questions to a specific role..."
                className="block w-full rounded-md border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
              />
            </div>

            {state?.error && <p className="text-sm text-danger">{state.error}</p>}

            <Button type="submit" disabled={pending} className="self-start">
              {pending ? "Generating..." : "Generate Interview Questions"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
