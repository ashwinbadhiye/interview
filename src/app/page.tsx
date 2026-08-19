import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { HeroPreview } from "./HeroPreview";
import { BentoFeatures } from "./BentoFeatures";

const LOOP_STEPS = [
  {
    n: "01",
    title: "Upload",
    body: "Drop in a resume and, optionally, the job description you're targeting. We read both — no forms to fill out by hand.",
  },
  {
    n: "02",
    title: "Tailored interview",
    body: "A question set is generated to match your actual skills and seniority — coding, technical, behavioral, and system design for senior roles.",
  },
  {
    n: "03",
    title: "AI feedback",
    body: "Answer each question in-browser. Every answer is graded immediately — score, strengths, gaps — so you're not waiting for a report to know how you did.",
  },
  {
    n: "04",
    title: "Session report",
    body: "Once you're done, get a cross-cutting read on your performance: what's strong, what's shaky, and specific topics to study next.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="font-display text-lg tracking-tight text-ink">
            InterviewPrep<span className="text-accent">AI</span>
          </span>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/login" className="text-muted transition-colors hover:text-ink">
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-accent px-4 py-2 font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-20 sm:pt-28 lg:grid-cols-2 lg:gap-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-warm">
              Practice like it&apos;s the real thing
            </p>
            <h1 className="font-display mt-5 text-5xl leading-[1.05] tracking-tight text-ink">
              Interview prep built from
              <br />
              <em className="italic text-accent">your</em> resume, not a template.
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted">
              Upload your resume or paste a job description and get a mock interview tailored to
              your skills and the role you actually want — graded by AI as you go.
            </p>
            <div className="mt-10 flex items-center gap-4">
              <Link href="/signup">
                <Button className="px-6 py-3 text-base">Get started</Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" className="px-6 py-3 text-base">
                  Log in
                </Button>
              </Link>
            </div>
          </div>

          <HeroPreview />
        </section>

        <section className="border-t border-line bg-paper-raised">
          <div className="mx-auto max-w-5xl px-6 py-20">
            <p className="font-mono text-xs uppercase tracking-wide text-accent-warm">
              What you get
            </p>
            <h2 className="font-display mt-2 text-2xl tracking-tight text-ink sm:text-3xl">
              A loop that gets sharper every session.
            </h2>
            <div className="mt-10">
              <BentoFeatures />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
            How it works
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LOOP_STEPS.map((step) => (
              <Card key={step.n} className="p-5">
                <span className="font-mono text-xs text-accent-warm">{step.n}</span>
                <h3 className="font-display mt-2 text-lg text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h2 className="font-display text-3xl tracking-tight text-ink">
            Stop guessing what they&apos;ll ask.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted">
            Every question set is generated for you — not recycled from a generic bank — so
            practice time goes toward the interview you&apos;re actually walking into.
          </p>
          <div className="mt-8">
            <Link href="/signup">
              <Button className="px-6 py-3 text-base">Start your first mock interview</Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-6 py-8 text-center text-xs text-muted">
        InterviewPrepAI
      </footer>
    </div>
  );
}
