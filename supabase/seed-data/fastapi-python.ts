import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "FastAPI / Python" topic. Generalized from personal
// interview-prep notes — no project names, company names, or first-person
// job history, just the reusable technical Q&A.
export const FASTAPI_PYTHON_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "FastAPI / Python",
    skillKeywords: ["fastapi", "python", "async", "asyncio", "backend"],
    type: "technical",
    difficulty: "easy",
    prompt: "In FastAPI, when should a route be defined as async, and when is that a bad idea?",
    modelAnswer:
      "Use async for any route that spends time waiting on I/O — database calls, external API requests, LLM calls — because while it's waiting, the event loop can go handle other incoming requests instead of sitting idle. That's the whole benefit: one worker can juggle many concurrent I/O-bound requests. What you should avoid is putting heavy CPU-bound work directly inside an async route, because Python's event loop is single-threaded for async code — a long CPU-bound computation blocks that loop and stalls every other request being handled concurrently on it. CPU-heavy work belongs in a background worker or a separate process/thread pool, not inline in an async handler.",
  },
  {
    topic: "FastAPI / Python",
    skillKeywords: ["fastapi", "pydantic", "validation", "python"],
    type: "technical",
    difficulty: "easy",
    prompt: "What does Pydantic do for you in a FastAPI application, and why does it matter?",
    modelAnswer:
      "You define the expected shape of a request (or response) as a Pydantic model — a class with typed fields — and FastAPI automatically validates every incoming request against that model before your route code runs. If a field is the wrong type, missing, or malformed, the request is rejected with a clear, structured error automatically, instead of your handler code crashing partway through or silently processing bad data. It saves a large amount of manual validation boilerplate you'd otherwise write by hand, and because the models are also used to generate FastAPI's automatic OpenAPI docs, the same schema definition doubles as both validation and documentation.",
  },
  {
    topic: "FastAPI / Python",
    skillKeywords: ["fastapi", "python", "dependency injection", "backend"],
    type: "technical",
    difficulty: "medium",
    prompt: "What problem does FastAPI's dependency injection system (the Depends mechanism) solve?",
    modelAnswer:
      "It lets you factor out logic that many routes need — authenticating the current user, opening a database session, checking permissions, parsing shared query parameters — into a reusable function that FastAPI runs before the route handler and injects the result into it. Without it, every route would duplicate that setup and teardown logic inline. Because dependencies can themselves depend on other dependencies, and FastAPI resolves and caches them per-request, it keeps route functions focused on their actual business logic while common cross-cutting concerns like auth and database sessions stay centralized and consistent across the API.",
  },
  {
    topic: "FastAPI / Python",
    skillKeywords: ["python", "coding", "list comprehension", "algorithms"],
    type: "coding",
    difficulty: "easy",
    prompt: "Write a Python function that takes a list of dictionaries representing users (each with 'name' and 'age' keys) and returns a list of just the names of users who are 18 or older, sorted alphabetically.",
    modelAnswer:
      "A clean way to write this: `def adult_names(users): return sorted(u['name'] for u in users if u['age'] >= 18)`. This uses a generator expression inside `sorted()` to filter for age >= 18 and extract the name in one pass, then sorts the resulting names alphabetically. It avoids building an intermediate list before sorting, reads close to the problem statement (filter, then extract, then sort), and handles an empty input list correctly by returning an empty list. A production version would likely add a guard for missing keys (`u.get('age', 0)`) if the input isn't guaranteed to be well-formed.",
  },
  {
    topic: "FastAPI / Python",
    skillKeywords: ["fastapi", "python", "background tasks", "queue"],
    type: "technical",
    difficulty: "medium",
    prompt: "A FastAPI endpoint needs to trigger a slow operation (e.g., sending an email or calling an external AI model) without making the caller wait for it to finish. How do you handle that?",
    modelAnswer:
      "For lightweight, fire-and-forget work, FastAPI's built-in BackgroundTasks lets you schedule a function to run after the response is sent, so the caller gets a fast response while the work happens right after. For anything heavier, longer-running, or that needs retry/reliability guarantees, that's better handled by a proper task queue (like Celery, RQ, or an equivalent) backed by a message broker such as Redis — the API enqueues a job and returns immediately, and a separate worker process picks it up and processes it independently of the request lifecycle. The dividing line is reliability and scale: BackgroundTasks runs in the same process and doesn't survive a server restart or scale independently, while a real queue does both.",
  },
  {
    topic: "FastAPI / Python",
    skillKeywords: ["python", "gil", "concurrency", "multiprocessing"],
    type: "technical",
    difficulty: "hard",
    prompt: "What is Python's Global Interpreter Lock (GIL), and how does it affect how you'd scale a CPU-bound Python service versus an I/O-bound one?",
    modelAnswer:
      "The GIL ensures only one thread executes Python bytecode at a time within a single process, even on a multi-core machine. For I/O-bound work, this mostly doesn't matter in practice — async/await (or threads) let the process handle many concurrent requests because the GIL is released while waiting on I/O like network or disk calls. For CPU-bound work, though, threads don't actually run Python code in parallel because of the GIL, so a CPU-heavy task doesn't get faster by adding more threads. To genuinely parallelize CPU-bound work in Python, you need multiple processes (via multiprocessing, or running multiple worker processes behind a load balancer, which is the common pattern for web services) rather than more threads within one process, since each process gets its own GIL and its own interpreter.",
  },
  {
    topic: "FastAPI / Python",
    skillKeywords: ["fastapi", "python", "api documentation", "openapi"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is one advantage FastAPI has for API documentation compared to manually maintaining API docs?",
    modelAnswer:
      "FastAPI generates interactive OpenAPI (Swagger) documentation automatically from your route definitions and Pydantic models — the request/response schemas, required fields, and types are all derived directly from the same code that validates requests, so the docs can't silently drift out of sync with the actual API the way hand-written documentation often does. Anyone consuming the API gets a live, testable UI showing exactly what each endpoint expects and returns, which reduces the back-and-forth of clarifying API contracts across a team or with external consumers.",
  },
];
