"use client";

import { useState } from "react";
import type { QuestionSet } from "@/lib/types";

export default function Home() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuestionSet | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resumeFile) {
      setError("Please upload a resume file (PDF or text).");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      if (jdText.trim()) formData.append("jdText", jdText);

      const res = await fetch("/api/generate-questions", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }

      const data = (await res.json()) as QuestionSet;
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans">
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          InterviewPrepAI
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Upload your resume, optionally paste a job description, and get a tailored mock
          interview question set.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-1">
              Resume (PDF or .txt)
            </label>
            <input
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-zinc-700 dark:text-zinc-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-1">
              Job description (optional)
            </label>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={6}
              placeholder="Paste the job description here to tailor questions to a specific role..."
              className="block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-black dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="self-start rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Interview Questions"}
          </button>
        </form>

        {error && (
          <p className="mt-6 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        {result && (
          <div className="mt-10 flex flex-col gap-6">
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
              <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                Candidate Profile
              </h2>
              <dl className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                <dt className="font-medium">Seniority</dt>
                <dd>{result.profile.seniority}</dd>
                <dt className="font-medium">Years</dt>
                <dd>{result.profile.yearsOfExperience}</dd>
                <dt className="font-medium">Skills</dt>
                <dd>{result.profile.skills.join(", ")}</dd>
                {result.targetRole && (
                  <>
                    <dt className="font-medium">Target Role</dt>
                    <dd>{result.targetRole}</dd>
                  </>
                )}
              </dl>
            </div>

            {result.questions.map((q) => (
              <div
                key={q.id}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4"
              >
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black px-2 py-0.5 uppercase">
                    {q.type}
                  </span>
                  <span className="text-zinc-500">{q.difficulty}</span>
                  <span className="text-zinc-500">· {q.topic}</span>
                </div>
                <p className="mt-2 text-sm text-black dark:text-white whitespace-pre-wrap">
                  {q.prompt}
                </p>
                {q.starterCode && (
                  <pre className="mt-3 overflow-x-auto rounded bg-zinc-900 text-zinc-100 text-xs p-3">
                    <code>{q.starterCode}</code>
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
