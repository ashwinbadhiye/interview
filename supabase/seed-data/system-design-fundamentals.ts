import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "System Design Fundamentals" topic. Generalized from
// personal interview-prep notes — no project names, company names, or
// first-person job history, just the reusable technical Q&A.
export const SYSTEM_DESIGN_FUNDAMENTALS_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["system design", "approach", "framework"],
    type: "system-design",
    difficulty: "easy",
    prompt: "What's a repeatable structure for approaching any system-design question, so you don't miss something important under interview pressure?",
    modelAnswer:
      "A structure that scales to almost any prompt: first, clarify the actual requirements and rough scale — what does the system need to do, how many users, how much data, read-heavy or write-heavy, so you're not designing for the wrong problem. Second, sketch the high-level pieces — client, API layer, services, database, cache — as boxes and arrows before diving into any one of them. Third, work out the data model — the core entities and how they relate. Fourth, address scale — caching, stateless servers behind a load balancer, background jobs/queues for slow or bursty work, read replicas if reads dominate. Fifth, address failure — retries, timeouts, fallbacks, graceful degradation. Sixth, if correctness is critical (money, inventory, anything where a wrong value has real cost), call out transactions and idempotency explicitly. Saying this structure out loud as you go is itself valuable — it signals a systematic approach rather than a random brain-dump, and it keeps you from spending the whole conversation on one box while never mentioning failure handling.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["system design", "building blocks", "architecture"],
    type: "technical",
    difficulty: "easy",
    prompt: "What are the standard building blocks that show up in almost every web system's architecture?",
    modelAnswer:
      "A client (browser or app) talks to an API server over HTTP. The API server holds the business logic and reads/writes a database. A cache sits in front of slow or frequently-repeated reads so they don't have to hit the database every time. A load balancer spreads incoming traffic across multiple identical API server instances so no single one is overwhelmed. A message queue holds background or bursty work so it's processed steadily by workers instead of blocking the user's request. And external/third-party services supply data or capabilities the system doesn't own itself. Almost every system-design answer is really just: which of these pieces does this specific feature need, and how do they connect — the toolbox is small and reused constantly, what changes is the combination.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["load balancer", "stateless", "horizontal scaling"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is a load balancer, and why does it require your application servers to be stateless?",
    modelAnswer:
      "A load balancer sits in front of multiple identical server instances and routes each incoming request to one of them, so traffic is spread out and no single server gets overwhelmed. For that to work correctly, the servers need to be stateless — meaning a server doesn't hold any per-user memory between requests, so it genuinely doesn't matter which server handles which request; any of them can serve any request equally well. Anything that does need to persist between requests — a user's session, a shopping cart, in-progress state — has to live somewhere shared, like the database or a cache (e.g., Redis), rather than in a single server's memory. This statelessness is precisely what makes horizontal scaling possible: adding more server instances behind the load balancer scales capacity, because nothing breaks by routing a given user's next request to a different machine than their last one.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["caching", "ttl", "cache invalidation", "redis"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you decide what to cache, and what's the core tradeoff you're making when you do?",
    modelAnswer:
      "Cache data that's read often relative to how often it changes, and that's expensive to compute or fetch — a database query that scans a lot of rows, an external API call, a heavy aggregation. The core tradeoff is staleness versus load: caching means some requests see a slightly out-of-date value in exchange for not hitting the expensive source every single time, so you have to set an expiry (TTL) that matches how tolerant the use case actually is to staleness — a few seconds for a live price feed, minutes or longer for something that rarely changes. For anything where a stale read is genuinely unacceptable — a bank balance, whether an order succeeded, anything where the user needs to see the current true state — you either don't cache it or invalidate the cache the moment the underlying data changes, rather than relying purely on a TTL to expire it. Redis is the common tool because it's an in-memory store, so reads come back in roughly a millisecond, fast enough that it's effectively free compared to hitting the database.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["message queue", "background jobs", "async", "system design"],
    type: "technical",
    difficulty: "medium",
    prompt: "When would you put a message queue in front of a piece of work, and what problem does it actually solve?",
    modelAnswer:
      "Use a queue any time work is slow, bursty, or doesn't need to complete before you respond to the user — sending a batch of notifications, generating a report, processing an uploaded file. Instead of doing that work inline and making the user wait (or worse, making the request time out), you drop a job onto the queue and return immediately, while separate worker processes pull jobs off the queue and work through them independently. This solves two problems at once: it keeps the user-facing request fast, and it absorbs bursts — if 10,000 jobs suddenly arrive at once (a predictable spike like a scheduled batch, or an unpredictable one like a traffic surge), they queue up and get processed steadily by however many workers you're running, rather than all hitting the system simultaneously and overwhelming it. It also adds reliability: if a worker crashes mid-job, the job can be retried rather than being silently lost, which isn't true of work done inline in a request that fails.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["read replica", "read-heavy", "write-heavy", "database scaling"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you think differently about scaling a read-heavy system versus a write-heavy one?",
    modelAnswer:
      "For a read-heavy system — most users mostly viewing data, like browsing a catalog or a dashboard — the two big levers are caching (so repeated reads don't hit the database at all) and read replicas (copies of the primary database that handle read-only queries, letting you scale read capacity horizontally while writes stay on a single primary for consistency). For a write-heavy system — lots of records being created or updated, like an event-logging or order-processing system — caching helps less, since you're not re-reading the same data repeatedly, so the focus shifts to write efficiency: batching writes where possible, making sure indexes aren't excessive (every index slows down writes since it has to be updated too), and if a single database's write throughput is genuinely the ceiling, partitioning the data across multiple databases by some key. Most systems lean read-heavy in practice, which is why caching and read replicas are the more commonly reached-for tools — write-heavy scaling (partitioning/sharding) is a more complex, more expensive step that's worth deferring until you've actually outgrown the simpler options.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["single point of failure", "redundancy", "fault tolerance"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is a single point of failure, and how do you design against it?",
    modelAnswer:
      "A single point of failure is any one component whose failure takes down the whole system — a single database instance with no replica, a single server with no others behind a load balancer, a single third-party data provider with no fallback. The fix is redundancy: run multiple instances of anything critical, add a replica or standby for the database, and where you depend on an external service, wrap it behind your own interface so you can add a fallback provider or degrade gracefully (serve the last known good data with a clear 'stale' indicator) instead of the whole feature breaking outright. The broader principle is designing for graceful degradation rather than all-or-nothing failure — when one part goes down, the rest of the system should keep working in a reduced capacity rather than the entire product going dark, and the user should always be able to tell the difference between 'this is live' and 'this is the last thing we successfully fetched.'",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["reliability", "retries", "timeouts", "graceful degradation"],
    type: "technical",
    difficulty: "hard",
    prompt: "What does it mean to design a system to be 'fault-tolerant,' concretely?",
    modelAnswer:
      "It means assuming failures will happen — a network call will time out, a downstream service will be briefly unavailable, a request will get duplicated by a client retry — and designing so those failures are contained and safe rather than catastrophic. Concretely: retries with exponential backoff for transient failures (a blip that resolves itself, rather than hammering a struggling service immediately again); timeouts on every external call so a slow dependency can't hang your request indefinitely; fallbacks and graceful degradation so a non-critical dependency being down doesn't take down the whole feature; idempotency on anything that could be retried, so a retry can't double-apply an effect; and monitoring/alerting so failures are caught and visible quickly rather than discovered by users reporting them. In domains where correctness matters more than raw uptime (anything touching money, for instance), the priority shifts slightly — failing safely and visibly (an error the user can see and retry) is better than an operation silently doing the wrong thing while appearing to succeed.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["real-time", "polling", "websockets", "system design"],
    type: "system-design",
    difficulty: "medium",
    prompt: "Design how you'd deliver near-real-time updates (e.g., live prices, a live dashboard) to many users. What are the options and how do you choose?",
    modelAnswer:
      "Two main approaches. Polling: the client periodically asks the server for the latest data (every few seconds). It's simple, works everywhere without special infrastructure, and is easy to reason about and debug — the tradeoff is that updates lag by up to the polling interval, and at large scale a lot of those polls return 'nothing changed.' Websockets (or server-sent events): the server pushes updates to connected clients the instant they happen, over a persistent connection. This gives genuinely instant updates but costs more to run and scale — you're holding open connections for every active client, which is a different operational shape than stateless HTTP request/response. In both cases, behind the scenes you'd have a background process pulling or receiving the underlying data (e.g., from a market-data provider) and writing it to a shared, fast cache, so the API layer (whichever delivery mechanism you pick) reads from that cache rather than hitting the original data source per user — decoupling how many clients you're serving from how much load hits the source. The practical default is to start with polling because it's simpler and cheaper to run, and move to websockets specifically for the features where truly instant delivery is worth the added operational complexity, not everywhere by default.",
  },
  {
    topic: "System Design Fundamentals",
    skillKeywords: ["database scaling", "sharding", "partitioning", "system design"],
    type: "system-design",
    difficulty: "hard",
    prompt: "Walk through, in order, how you'd scale a database as a product's data and traffic grow — what do you try first, and when do you reach for sharding?",
    modelAnswer:
      "Start with the cheapest and least risky options and only escalate once you've genuinely outgrown them. First: make sure indexes match the actual query patterns and fix any full-table-scan queries — this alone resolves most performance problems. Second: add caching in front of hot, repeated reads so they never reach the database. Third: add read replicas — copies of the primary that serve read-only queries — if reads are the bottleneck, which is the common case since most systems are read-heavy. Only after those are genuinely maxed out would sharding/partitioning enter the picture: splitting the data itself across multiple database instances by some key (e.g., by user ID range, or by tenant), so no single database instance holds or serves all the data. Sharding solves a real scaling ceiling, but it adds substantial complexity — cross-shard queries and joins become hard or impossible, rebalancing shards as data grows unevenly is an ongoing operational burden, and application code has to know how to route to the right shard. Because of that complexity cost, it's worth treating sharding as a last resort reached for only when you've confirmed indexing, caching, and read replicas are insufficient — most products never actually reach that point.",
  },
];
