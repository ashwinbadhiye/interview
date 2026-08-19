import type { ReactNode } from "react";

type PillTone = "neutral" | "success" | "warning" | "danger" | "accent";

const TONE_CLASSES: Record<PillTone, string> = {
  neutral: "bg-paper text-muted border-line",
  success: "bg-success-bg text-success border-transparent",
  warning: "bg-warning-bg text-warning border-transparent",
  danger: "bg-danger-bg text-danger border-transparent",
  accent: "bg-accent text-accent-ink border-transparent",
};

export function Pill({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: PillTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide font-mono ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
