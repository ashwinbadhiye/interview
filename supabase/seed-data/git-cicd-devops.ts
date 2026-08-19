import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "Git / CI-CD / DevOps" topic. Generalized from
// personal interview-prep notes — no project names, company names, or
// first-person job history, just the reusable technical Q&A.
export const GIT_CICD_DEVOPS_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["git", "branching", "pull request", "version control"],
    type: "technical",
    difficulty: "easy",
    prompt: "How do you use Git day to day on a team, in terms of branching and review workflow?",
    modelAnswer:
      "Branch per feature or fix off the main branch, commit small and often with clear, descriptive messages, then open a pull request so someone else reviews the change before it merges. The goal is that main always stays deployable — nobody works directly on it, and nothing lands without review. This keeps everyone's in-progress work isolated from everyone else's until it's actually ready, and the review step catches bugs, design issues, or missed edge cases before they reach production rather than after.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["git", "merge", "rebase", "version control"],
    type: "technical",
    difficulty: "medium",
    prompt: "What's the difference between merge and rebase, and when would you use each?",
    modelAnswer:
      "Both combine changes from one branch into another, but they produce different history. Merge keeps the full history including a merge commit that records exactly when and how the branches came together — it's the 'honest' option since it doesn't rewrite anything. Rebase replays your branch's commits on top of the latest main, producing a clean, linear history without a merge commit, which reads more simply afterward. A common convention is to use merge for shared/long-lived branches (since rewriting shared history breaks things for anyone else who has that branch), and rebase to tidy up your own feature branch — squashing or reordering your own commits — before opening a pull request. The rule most teams follow is: never rebase a branch other people are already working off of, since rebase rewrites commit history and anyone with the old version will get conflicting histories.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["git", "merge conflict", "version control"],
    type: "technical",
    difficulty: "easy",
    prompt: "Walk through how you resolve a merge conflict.",
    modelAnswer:
      "A conflict just means two people changed the same lines and Git can't automatically decide which version should win. Git marks the conflicting sections in the file with conflict markers showing both versions; you open the file, look at both sides, and manually decide the correct final result — sometimes it's cleanly one side, sometimes it's a combination of both, sometimes neither and you need to write something new. Once you've edited the file to the correct final state, you remove the conflict markers, stage the resolved file, and complete the merge or rebase. It's a mechanical, not scary process — the skill is understanding both changes well enough to pick (or combine) the right end state, not the Git commands themselves.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["ci/cd", "continuous integration", "continuous deployment"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is CI/CD, and why does it matter for a team?",
    modelAnswer:
      "CI, continuous integration, means every push automatically triggers tests and a build, so breakages are caught immediately rather than discovered days later by someone else. CD, continuous deployment (or delivery), means passing changes are then automatically shipped — commonly to a staging environment automatically, and to production either automatically on merge or via a manual approval click. Together, CI/CD lets a team push small changes frequently with confidence, because the pipeline is continuously verifying the system rather than relying on someone manually testing and copying files to a server, which doesn't scale and is error-prone.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["ci/cd", "github actions", "pipeline", "devops"],
    type: "technical",
    difficulty: "medium",
    prompt: "Walk through a CI/CD pipeline you'd set up for a typical web application.",
    modelAnswer:
      "On every push or pull request: install dependencies, run the linter, run the automated test suite, and build the application. If any step fails, the pull request is blocked from merging, so broken code can't land on main. On merge to main: automatically deploy to a staging environment, run a quick smoke check to confirm the deploy actually works, then deploy to production either automatically or behind a manual approval gate depending on how much risk tolerance the team has. Tools like GitHub Actions make this straightforward to configure directly alongside the codebase. It's also worth deliberately keeping the pipeline fast — a slow pipeline is one people start working around or skipping, which defeats the purpose.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["deployment", "rollback", "staging", "devops"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you deploy safely, and what's your plan when a deploy causes a problem?",
    modelAnswer:
      "Deploy to a staging environment first and verify there before production, so problems are caught before real users see them. Keep individual deploys small and frequent rather than large and infrequent — when something breaks, a small deploy makes it much easier to identify what caused it, since there's less surface area to investigate. Most importantly, make rollback fast — ideally a single command or click to return to the last known-good version — because most production outages trace back to a bad deploy, and if you can roll back within a minute or two, the incident stays small instead of turning into an extended outage. At larger scale, this extends to gradual/canary rollouts (releasing to a small percentage of traffic first), but the underlying principle is identical: small changes, fast and easy undo.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["staging", "environment", "testing"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is a staging environment, and why is it worth having even for a small team?",
    modelAnswer:
      "A staging environment is a copy of production — same infrastructure setup, ideally close to the same configuration — used to test changes with safe or synthetic data before they reach real users. Its value is catching the class of bugs that only show up outside a developer's local machine: environment-specific configuration issues, integration problems with real (or realistic) external services, deployment steps that work differently than expected. It's the classic 'worked on my laptop but broke in the real environment' failure mode, caught before it reaches customers instead of after.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["docker", "kubernetes", "containers", "devops"],
    type: "technical",
    difficulty: "medium",
    prompt: "What does Docker give you, and would you reach for Kubernetes for a small team's application?",
    modelAnswer:
      "Docker packages an application together with everything it needs to run — dependencies, runtime, configuration — into a container that behaves the same regardless of the underlying host, eliminating a large class of 'works on my machine' problems. Kubernetes orchestrates many containers across a fleet of machines, handling auto-scaling, self-healing (restarting failed containers), and rolling deployments — but it's a genuinely heavy piece of infrastructure to operate. For a small team, it's worth questioning whether Kubernetes is actually needed versus running Docker containers on a simpler, managed platform (a managed container service, a PaaS) until the team has clearly outgrown that — reaching for Kubernetes by default, before there's a real operational need for its complexity, tends to cost more in ongoing maintenance burden than it saves.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["observability", "monitoring", "logging", "devops"],
    type: "technical",
    difficulty: "medium",
    prompt: "What does 'basic observability' mean for a small team's production system, and what's actually worth setting up early?",
    modelAnswer:
      "At small scale, basic and genuinely useful beats an elaborate observability stack nobody has time to maintain. The essentials: structured logging so you can reconstruct what happened when something goes wrong, automated error tracking so the team is alerted when something breaks instead of finding out from a user complaint, and a handful of core metrics — is the service up, how slow are responses, what's the current error rate. The goal is catching problems before users report them and being able to debug quickly once something does break. It's fine to add deeper observability (distributed tracing, detailed dashboards, SLO tracking) as the system and team grow — starting minimal and useful beats over-investing in tooling before there's enough production traffic to justify it.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["incident response", "outage", "production", "system-design"],
    type: "system-design",
    difficulty: "hard",
    prompt: "Walk through how you'd handle a production outage, from the moment you're alerted to the postmortem.",
    modelAnswer:
      "First priority is stopping the bleeding — get the system back to a working state as fast as possible, even if that means rolling back the most recent deploy or temporarily serving cached/degraded data rather than a hard failure, and communicate that you're actively on it so stakeholders aren't left guessing. Once the immediate impact is contained and the system is stable, investigate to find the actual root cause rather than just patching the visible symptom, since a symptom-level fix often lets the same underlying issue resurface differently later. After that, put something in place — a test, a monitor, a process change — so the same failure mode can't recur silently the same way again. The postmortem process itself should stay blameless: the goal is understanding what broke in the system and process, not assigning fault to a person, because a blame-oriented postmortem culture makes people hide problems instead of surfacing them early next time.",
  },
  {
    topic: "Git / CI-CD / DevOps",
    skillKeywords: ["git", "pull request", "code review", "commit"],
    type: "behavioral",
    difficulty: "easy",
    prompt: "What makes a good commit and a good pull request?",
    modelAnswer:
      "A good commit is small and focused on one logical change, with a message that explains what changed and, more importantly, why — the diff itself already shows what changed line by line, so the message's job is to capture the reasoning and context that isn't visible in the code. A good pull request follows the same principle at a larger scale: it does one thing, not ten unrelated things bundled together, which makes it fast and realistic to review properly rather than rubber-stamped because it's too large to actually digest. Small, focused PRs get reviewed faster, are safer to merge since the blast radius of a mistake is smaller, and are easy to revert cleanly if something turns out to be wrong — a large PR that mixes a refactor with a feature with a bug fix is much harder to safely roll back if only one part causes a problem.",
  },
];
