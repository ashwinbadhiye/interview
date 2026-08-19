import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import type { CandidateProfile } from "@/lib/types";

// Rough categorization for a resume-style skills section — a flat skills
// list reads more like a real resume when grouped, even without the model
// tagging categories itself. Order matters: first matching bucket wins.
const SKILL_CATEGORIES: { label: string; match: RegExp }[] = [
  { label: "Languages", match: /^(typescript|javascript|python|go|rust|java|c\+\+|c#|dart|sql)$/i },
  {
    label: "Frameworks & Libraries",
    match: /(react|next\.?js|node\.?js|fastapi|django|flask|express|flutter|tailwind|prisma)/i,
  },
  { label: "Data & Infrastructure", match: /(postgres|mysql|redis|vector|database|aws|gcp|docker|kubernetes|ci.?cd)/i },
  { label: "AI & ML", match: /(llm|rag|vector|embedding|openai|ai|ml|agent)/i },
];

function categorizeSkills(skills: string[]) {
  const buckets = new Map<string, string[]>();
  const other: string[] = [];

  for (const skill of skills) {
    const category = SKILL_CATEGORIES.find((c) => c.match.test(skill));
    if (category) {
      const list = buckets.get(category.label) ?? [];
      list.push(skill);
      buckets.set(category.label, list);
    } else {
      other.push(skill);
    }
  }

  const ordered = SKILL_CATEGORIES.map((c) => [c.label, buckets.get(c.label) ?? []] as const).filter(
    ([, list]) => list.length > 0,
  );
  if (other.length > 0) ordered.push(["Other", other]);
  return ordered;
}

export function ResumeCard({
  profile,
  compact = false,
}: {
  profile: CandidateProfile;
  compact?: boolean;
}) {
  const skillGroups = categorizeSkills(profile.skills);

  return (
    <Card className="overflow-hidden p-0">
      <div className={`border-b border-line bg-paper-raised px-6 ${compact ? "py-5" : "py-6"}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              Candidate profile
            </p>
            <h2 className={`font-display mt-1 text-ink ${compact ? "text-2xl" : "text-3xl"}`}>
              {profile.name ?? "Your profile"}
            </h2>
            {profile.roles.length > 0 && (
              <p className="mt-1.5 text-sm font-medium text-accent">{profile.roles.join(" · ")}</p>
            )}
          </div>
          <div className="flex items-center gap-2 sm:flex-col sm:items-end sm:gap-1.5">
            <Pill tone="accent" className="capitalize">
              {profile.seniority}
            </Pill>
            <span className="font-mono text-xs text-muted">
              {profile.yearsOfExperience} yr{profile.yearsOfExperience === 1 ? "" : "s"} experience
            </span>
          </div>
        </div>

        {!compact && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{profile.summary}</p>
        )}
      </div>

      {skillGroups.length > 0 && (
        <div
          className={`grid grid-cols-1 gap-x-8 gap-y-4 px-6 sm:grid-cols-2 ${compact ? "py-4" : "py-5"}`}
        >
          {skillGroups.map(([label, skills]) => (
            <div key={label}>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-line px-3 py-1 text-xs text-ink"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
