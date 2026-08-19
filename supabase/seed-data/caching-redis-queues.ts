import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "Caching / Redis / Queues" topic. Generalized from
// personal interview-prep notes — no project names, company names, or
// first-person job history, just the reusable technical Q&A.
export const CACHING_REDIS_QUEUES_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "Caching / Redis / Queues",
    skillKeywords: ["caching", "redis", "performance"],
    type: "technical",
    difficulty: "easy",
    prompt: "When and what would you cache in a typical web application?",
    modelAnswer:
      "Cache things that are read frequently and don't change on every request — that's the classic high-value case, since you save the cost of recomputing or re-fetching the same result over and over. The tradeoff is staleness: a cached value can be out of date until it expires or gets invalidated, so you set an expiry (TTL) based on how fast the underlying data actually changes, and you need some plan for invalidating or refreshing the cache when the source data does change in a way that matters. Data like reference lists, computed aggregates, or anything expensive to produce but slow-changing (prices, configuration, popular content) tends to be the best caching candidate; per-user, rapidly-changing, or safety-critical data needs more care.",
  },
  {
    topic: "Caching / Redis / Queues",
    skillKeywords: ["redis", "in-memory", "caching"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is Redis, and why is it commonly used as a caching layer?",
    modelAnswer:
      "Redis is an in-memory data store — everything it holds lives in RAM rather than on disk, which is what makes reads and writes return in roughly a millisecond, far faster than a typical database round trip. That speed is exactly what a cache needs to be useful: if fetching from the cache weren't meaningfully faster than the original data source, caching wouldn't be worth the added complexity. Redis also does more than plain key-value caching — counters, rate limiting, pub/sub messaging, sorted sets for leaderboards — but the most common use is as a fast, shared cache that multiple application servers can all read from and write to, avoiding each server keeping its own inconsistent local cache.",
  },
  {
    topic: "Caching / Redis / Queues",
    skillKeywords: ["cache invalidation", "ttl", "redis", "caching"],
    type: "technical",
    difficulty: "medium",
    prompt: "Cache invalidation is famously one of the harder problems in computer science. How do you actually approach it?",
    modelAnswer:
      "Two common strategies, and the right one depends on how costly stale data actually is. Time-based invalidation just lets the cached value expire after a TTL (time-to-live) — simplest to implement, and perfectly fine for data where a few minutes of staleness doesn't matter, like weather or a slowly-changing product catalog. Event-based invalidation actively clears or updates the cached entry the moment the underlying data changes — more complex to wire up correctly (you have to find every code path that mutates the data and hook invalidation into it) but necessary when stale data is actually unacceptable, like a user's current account balance. In practice, most systems use time-based TTLs for most cached data by default, and reserve event-based invalidation for the specific cases where staleness would cause a real problem.",
  },
  {
    topic: "Caching / Redis / Queues",
    skillKeywords: ["message queue", "async processing", "background jobs"],
    type: "technical",
    difficulty: "medium",
    prompt: "Why would you use a message queue in a backend system?",
    modelAnswer:
      "To get slow or unreliable work off the critical path of a user's request. Instead of making a user wait while the server sends an email, calls an external AI model, or generates a report synchronously, you drop that task onto a queue and a separate worker process picks it up and handles it in the background — the user gets a fast response immediately, and the slower work still happens reliably, with retries if it fails. A queue also smooths out traffic spikes: instead of a burst of requests all hitting a downstream dependency at once and potentially overwhelming it, the queue absorbs the burst and workers process it at a sustainable pace.",
  },
  {
    topic: "Caching / Redis / Queues",
    skillKeywords: ["caching", "redis", "cache-aside", "read-through"],
    type: "technical",
    difficulty: "medium",
    prompt: "What's the difference between cache-aside and read-through/write-through caching strategies?",
    modelAnswer:
      "In cache-aside (also called lazy loading), the application code is responsible for checking the cache first, and on a miss, fetching from the actual data source and populating the cache itself before returning the result — the cache is a passive store that the application manages explicitly. In read-through/write-through, the cache sits in front of the data source as a layer the application always talks to, and the cache itself is responsible for loading from (or writing to) the underlying store on a miss or a write, so the application code doesn't need cache-miss logic scattered through it. Cache-aside is simpler to reason about and more common in practice, especially with a general-purpose store like Redis sitting alongside application code; read-through/write-through tends to show up more in systems built specifically around a caching layer as a core architectural piece.",
  },
  {
    topic: "Caching / Redis / Queues",
    skillKeywords: ["caching", "queue", "scaling", "system-design"],
    type: "system-design",
    difficulty: "hard",
    prompt: "Design the caching and background-processing strategy for a system that reads and displays data (e.g., prices, status, or a computed report) that changes on a schedule but is read very frequently by many users.",
    modelAnswer:
      "Since the source data updates on a predictable schedule rather than continuously, pull it on that schedule (a cron job or scheduled worker) and write the result into Redis with an expiry set slightly past the next expected update, rather than fetching from the original source on every user request. All read traffic then serves straight from the cache, so a large number of concurrent users asking for the same data costs one fetch from the source instead of one per user — dramatically cheaper and faster. To avoid a stampede where the cache entry expires and many concurrent requests all miss at once and hammer the source simultaneously, use a single-flight pattern (or a short-lived lock) so only one request refreshes the cache while others wait for that result. Anything computationally heavier than a simple fetch — generating a report, calling an AI model to summarize data — should go through a background job queue rather than being computed inline during a request, so a slow computation doesn't block or time out a user-facing request. Add monitoring on cache hit rate and queue depth so you can see whether the caching layer is actually doing its job, rather than assuming it is.",
  },
  {
    topic: "Caching / Redis / Queues",
    skillKeywords: ["scaling", "horizontal scaling", "stateless", "system-design"],
    type: "system-design",
    difficulty: "medium",
    prompt: "What does it mean for a service to be 'stateless,' and why does that matter for scaling it horizontally?",
    modelAnswer:
      "A stateless service doesn't keep any request-specific or user-specific data in the memory of a particular server instance between requests — anything that needs to persist (session data, uploaded files, computed results) is stored externally, in a database, cache, or object store, rather than on that one server. This matters for horizontal scaling because it means any incoming request can be routed to any server instance behind a load balancer — there's no requirement that a given user's requests keep hitting the same server, since no server is holding onto state that only it knows about. That's what makes it possible to scale a service by simply adding more server instances (horizontal scaling) rather than making one server bigger (vertical scaling), and it also makes the system more resilient, since any single instance can be restarted or replaced without losing user state.",
  },
];
