import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "SQL / Databases" topic. Generalized from personal
// interview-prep notes — no project names, company names, or first-person
// job history, just the reusable technical Q&A.
export const SQL_DATABASES_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "database", "index", "performance"],
    type: "technical",
    difficulty: "easy",
    prompt: "A query that used to be fast is now slow. What's your first move, and what's the most common cause?",
    modelAnswer:
      "First check whether the query is using an index — the single most common cause of a slow query is a full table scan happening on a column that's being filtered or joined on without an index, which gets progressively worse as the table grows. Add the right index on that column (or combination of columns for a compound filter), stop selecting columns you don't actually need in the response, and add pagination if the query returns an unbounded number of rows. It's also worth checking for the N+1 pattern — one query per item in a loop instead of a single batched query — which often masquerades as 'the query is slow' when actually it's many queries adding up.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "n+1", "orm", "join"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is the N+1 query problem, and how do you fix it?",
    modelAnswer:
      "It happens when you run one query to fetch a list of items, then a separate query per item to fetch each item's related details — so a list of N items ends up costing 1 + N queries instead of one well-formed query. This is easy to introduce accidentally with an ORM's lazy-loading relationships, where accessing a related field inside a loop silently triggers a new query per iteration. The fix is to fetch everything you need in one query up front — a JOIN that pulls the related data alongside the main rows, or, where a join isn't natural, batching the related lookups into a single IN (...) query instead of one per item. Most ORMs have an explicit mechanism for this (eager loading / prefetching), and it's worth knowing how to spot the pattern in a query log, since N+1 problems often only become visible under real data volume, not in a small dev dataset.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "nosql", "database design", "postgresql", "mongodb"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you decide between a SQL and a NoSQL database for a new product's core data?",
    modelAnswer:
      "Default to SQL/relational for data that has real relationships and needs consistency — users, transactions, orders, anything where you'll want joins and where correctness matters (an inventory count shouldn't accidentally drift because two writes raced). Postgres or MySQL are the well-understood default and cover the vast majority of product data models. Reach for NoSQL for specific cases where its tradeoffs actually pay off: high-volume, loosely-structured, or schema-flexible data — logs, raw event streams, chat/message history — where you don't need strong relational guarantees and want to scale horizontally with less friction. Choosing NoSQL for the core relational data purely for schema flexibility tends to backfire once you need real relationships between entities — those come back to bite you later as application-level joins that the database isn't designed to do efficiently.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "transaction", "acid", "consistency"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is a database transaction, and why does it matter?",
    modelAnswer:
      "A transaction groups multiple operations so they all succeed together or all fail together — there's no in-between state where only some of them took effect. The classic example is transferring money between two accounts: debiting one account and crediting the other must both happen, or neither should, otherwise money either disappears or gets duplicated. This is part of what ACID guarantees (atomicity specifically) give you, and it matters anywhere a single logical operation touches multiple rows or tables where a partial failure would leave the data in an inconsistent state.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "coding", "join", "query"],
    type: "coding",
    difficulty: "medium",
    prompt: "Given an `orders` table (id, user_id, total, created_at) and a `users` table (id, name, email), write a SQL query to find the top 5 users by total amount spent across all their orders.",
    modelAnswer:
      "`SELECT u.id, u.name, SUM(o.total) AS total_spent FROM users u JOIN orders o ON o.user_id = u.id GROUP BY u.id, u.name ORDER BY total_spent DESC LIMIT 5;` This joins users to their orders, groups by user so SUM aggregates each user's orders together, orders by the aggregated total descending, and limits to the top 5. Worth calling out: an INNER JOIN here excludes users with zero orders — if the requirement were 'top 5 spenders including users with $0 spent as a possibility,' you'd use a LEFT JOIN and COALESCE the sum to 0 instead, though that wouldn't change which users end up in a top-5-by-spend result. Also worth an index on orders(user_id) so the join itself is efficient at scale.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "database design", "normalization", "data modeling"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you approach data modeling for a new feature — how much do you normalize?",
    modelAnswer:
      "Start from the actual data and, just as importantly, how it's going to be read — not purely from how it's conceptually structured. Work out the entities and their relationships, normalize sensibly to avoid duplicated or inconsistent data, but not so aggressively that a common read path requires stitching together five or six joins for data that's almost always read together. Get indexes right for the queries you'll actually run, not hypothetical ones. It's also worth thinking a little ahead — will this table need to scale, is a field likely to change shape — without over-designing for scenarios that may never materialize; a data model that's easy to evolve later is usually better than one that tries to anticipate everything up front.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "database", "scaling", "read replica", "system-design"],
    type: "system-design",
    difficulty: "hard",
    prompt: "A product's read traffic on its primary database has grown significantly and queries are starting to slow down. Walk through how you'd address that, in order of what you'd try first.",
    modelAnswer:
      "Start with the cheapest, most targeted fixes: confirm the slow queries are actually using appropriate indexes, and add or adjust indexes for the specific query patterns that are hot. Add pagination anywhere an endpoint is returning unbounded result sets. Next, add caching (e.g., Redis) in front of data that's read often and doesn't change every request, so repeated identical reads don't hit the database at all. If read load is still the bottleneck after that, introduce read replicas and route read-only queries to them, keeping writes on the primary — this scales read capacity horizontally without touching write consistency. Move any slow, non-critical-path work (report generation, heavy aggregations) to background jobs so it's not competing with interactive queries for database resources. Throughout, add monitoring so you can see which queries or tables are actually the bottleneck rather than guessing and optimizing the wrong thing first — measuring before optimizing matters more at this stage than any specific technique.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "idempotency", "upsert", "retry", "payments"],
    type: "technical",
    difficulty: "hard",
    prompt: "What does idempotency mean at the database/SQL level, and how do you make a write operation (like placing an order or recording a payment) safe to retry?",
    modelAnswer:
      "Idempotent means running the same operation twice leaves the data in the same state as running it once — which matters because clients retry requests all the time (timeouts, network blips, a user double-clicking submit), and a retried write must not create a duplicate record or apply an effect twice. There are three complementary techniques. First, a UNIQUE constraint on a business key (an order ID the client generates, not an auto-increment) so a duplicate insert fails or is rejected at the database level instead of silently succeeding twice. Second, an UPSERT — in Postgres, `INSERT ... ON CONFLICT (key) DO NOTHING` or `DO UPDATE` — so a retried write either does nothing or merges into the existing row rather than duplicating it. Third, an idempotency key: a unique ID the client generates for a specific logical action, which the server stores alongside the result; if the same key arrives again, the server returns the original result instead of re-executing the operation — this is the pattern payment processors like Stripe use so a retried charge request can't charge twice. Pair whichever of these you use with a transaction so the write and any related updates (like decrementing inventory) commit or fail together.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "upsert", "on conflict", "postgresql"],
    type: "coding",
    difficulty: "medium",
    prompt: "Write a Postgres upsert that inserts a new order but is safe if the same order gets submitted twice (e.g., due to a client retry), and a second upsert that adds to a user's holding quantity or creates it if it doesn't exist yet.",
    modelAnswer:
      "For the order (idempotent no-op on retry): `INSERT INTO orders (order_id, user_id, symbol, qty, price) VALUES (:order_id, :user_id, :symbol, :qty, :price) ON CONFLICT (order_id) DO NOTHING RETURNING *;` — a UNIQUE constraint on order_id (ideally a client-generated ID tied to the logical action, not a server-side auto-increment) means a retried insert with the same order_id is silently ignored instead of creating a duplicate order. For the holding (idempotent merge): `INSERT INTO holdings (user_id, symbol, qty) VALUES (:user_id, :symbol, :qty) ON CONFLICT (user_id, symbol) DO UPDATE SET qty = holdings.qty + EXCLUDED.qty;` — this creates the row on the first call and adds to it on subsequent calls, using a composite unique constraint on (user_id, symbol). In practice I'd wrap both in one transaction so an order and its corresponding holding update happen atomically — you never want one to succeed without the other.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "race condition", "locking", "select for update", "concurrency"],
    type: "technical",
    difficulty: "hard",
    prompt: "Two requests try to spend from the same account balance at nearly the same time. How do you prevent both from succeeding and overdrawing the account?",
    modelAnswer:
      "This is a classic race condition: both requests read the same balance, both see enough funds, and both proceed — together overdrawing the account even though neither was wrong in isolation reading the initial state. The fix is to make the check-and-update atomic instead of two separate steps. One way: inside a transaction, `SELECT balance FROM accounts WHERE id = :id FOR UPDATE` locks that row, so a second concurrent transaction touching the same row blocks until the first commits (and by then sees the updated balance) — this serializes access to that specific row without locking the whole table. A simpler alternative for this specific case is a single atomic conditional update: `UPDATE accounts SET balance = balance - :amount WHERE id = :id AND balance >= :amount`, checking the affected row count afterward — if zero rows updated, there weren't sufficient funds, and the check-and-decrement happened as one indivisible database operation so there's no window for a second request to interleave. Either approach works; the underlying principle is the same — never read a value, decide in application code, and write it back as two separate round trips when concurrent requests can interleave in between.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "audit log", "append-only", "ledger"],
    type: "technical",
    difficulty: "medium",
    prompt: "For a system that needs a reliable audit trail of every change to a critical value (like an account balance or an inventory count), how would you model that in SQL rather than just storing the current value?",
    modelAnswer:
      "Storing only the current value in a mutable row means you lose all history — you can't answer 'how did we get here' or catch a bug that silently corrupted the number over time. The alternative is an append-only ledger: instead of updating a balance column in place, insert a new row for every change (amount, direction, reference to what caused it, timestamp), and derive the current value as the sum (or last running total) over that table. Rows are only ever inserted, never updated or deleted, so the full history is permanently reconstructable and auditable. This costs a bit more in query complexity (computing a current balance means aggregating, though you can maintain a cached running total updated in the same transaction as each ledger insert for fast reads) but it makes debugging 'why is this number wrong' possible after the fact, and in any regulated or compliance-sensitive domain (finance, healthcare billing) an auditable history isn't optional.",
  },
  {
    topic: "SQL / Databases",
    skillKeywords: ["sql", "window function", "latest per group", "running total"],
    type: "coding",
    difficulty: "medium",
    prompt: "Given a `price_history` table (symbol, price, ts), write a query to get the latest price for every symbol.",
    modelAnswer:
      "`SELECT symbol, price FROM (SELECT symbol, price, ROW_NUMBER() OVER (PARTITION BY symbol ORDER BY ts DESC) AS rn FROM price_history) t WHERE rn = 1;` — the window function ranks each symbol's rows by timestamp descending, restarting the count for every symbol (that's what PARTITION BY does), and keeping only row number 1 gives the most recent row per symbol without collapsing the data the way a plain GROUP BY + MAX would (which only gets you the max timestamp, not the other columns on that same row, without an extra join). This 'latest/first per group' pattern with ROW_NUMBER is one of the most broadly useful window-function idioms — the same shape solves deduplication (keep rn = 1, drop the rest) and top-N-per-group problems. I'd also index on (symbol, ts) so the underlying sort/partition is efficient at scale.",
  },
];
