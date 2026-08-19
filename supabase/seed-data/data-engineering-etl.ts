import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "Data Engineering / ETL Pipelines" topic. Generalized
// from personal interview-prep notes — no project names, company names, or
// first-person job history, just the reusable technical Q&A.
export const DATA_ENGINEERING_ETL_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["etl", "elt", "data pipeline", "data engineering"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is ETL, and how does it differ from ELT?",
    modelAnswer:
      "ETL stands for Extract, Transform, Load: pull data out of its source (a database, an API, files), clean and reshape it — fixing formats, deduplicating, joining, calculating derived fields — and then load the already-clean result into a data warehouse or target system. ELT reorders the last two steps: load the raw data into the warehouse first, then transform it inside the warehouse using its own compute. ELT has become the more common pattern with modern cloud warehouses (BigQuery, Snowflake, Redshift), because they're powerful and cheap enough to run heavy transformations directly, and tools like dbt make writing and managing those in-warehouse transformations clean and testable. The underlying goal is identical either way — reliably turn messy data from many sources into something clean and query-ready — ELT is just the more practical default given how capable modern warehouses are.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["data pipeline", "architecture", "orchestration"],
    type: "technical",
    difficulty: "medium",
    prompt: "Describe what a data pipeline looks like end to end, from source data to a dashboard someone reads.",
    modelAnswer:
      "Sources (an application database, a third-party API, uploaded files) feed into an ingestion step — a scheduled job that pulls the data on some interval. That raw data lands in a staging area (often within the warehouse itself). A transform step then cleans, deduplicates, joins, and reshapes it into well-modeled tables — typically fact and dimension tables designed for reporting. Downstream, BI tools (Power BI, Tableau, or a custom dashboard) read from those modeled tables to produce the reports and visualizations people actually look at. An orchestrator (like Airflow) sits over the whole thing, scheduling each step, running them in the correct dependency order, retrying failures, and alerting when something breaks — without it you're gluing together cron jobs and hoping nothing silently fails.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["data warehouse", "oltp", "olap", "database design"],
    type: "technical",
    difficulty: "medium",
    prompt: "What's the difference between a regular application database and a data warehouse, and why do you need both?",
    modelAnswer:
      "An application database (the one behind a live product) is optimized for OLTP — many small, fast transactional reads and writes, like inserting one order or updating one user's profile. A data warehouse is optimized for OLAP — analytical queries that scan large volumes of historical data to answer business questions, like total sales by region over the last year. These are different access patterns that want different storage strategies: warehouses are commonly columnar (data stored column-by-column rather than row-by-row), which lets an aggregation query that only touches a few columns skip reading the rest, making large scans much faster. Running heavy analytical queries directly against the live application database would compete with and slow down the production traffic it's actually meant to serve, which is why data gets copied out, cleaned, and reshaped into a separate warehouse purpose-built for analytics instead.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["data lake", "data warehouse", "unstructured data"],
    type: "technical",
    difficulty: "easy",
    prompt: "What's a data lake, and how is it different from a data warehouse?",
    modelAnswer:
      "A data lake stores raw data of any shape or format cheaply — structured, semi-structured, or completely unstructured (files, logs, images) — before anyone has necessarily decided exactly how it'll be used. A data warehouse stores cleaned, structured data that's already been modeled and is ready for analytical querying. A common architecture is to dump everything raw into the lake first (cheap storage, no upfront schema decisions), then transform the parts that are actually needed into the warehouse. The distinction in one line: a lake is 'store now, structure later'; a warehouse is 'already structured and query-ready.'",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["fact table", "dimension table", "star schema", "data modeling"],
    type: "technical",
    difficulty: "medium",
    prompt: "What are fact and dimension tables, and what's the difference between a star schema and a snowflake schema?",
    modelAnswer:
      "A fact table holds the measurable events you're analyzing — each row is one occurrence (a sale, a click, a trade) with numeric measures (amount, quantity) and foreign keys pointing to dimension tables for context. A dimension table holds the descriptive detail those keys point to — who the customer was, what the product was, what date it happened on. So a fact table might say 'on this date_id, this customer_id bought this product_id for this amount,' and the dimension tables supply what those IDs actually mean. A star schema arranges one fact table in the center with dimension tables joined directly around it — simple, few joins, fast for BI tools, and the common default. A snowflake schema takes it further by normalizing the dimension tables themselves into sub-tables (e.g., splitting a product dimension into product → category → department), which reduces duplication and storage at the cost of more joins and added query complexity. Star schema is the more common choice for reporting because simplicity and query speed usually outweigh the storage savings from normalizing further.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["normalization", "denormalization", "data warehouse"],
    type: "technical",
    difficulty: "medium",
    prompt: "Why do data warehouses often favor denormalized schemas when application databases favor normalized ones?",
    modelAnswer:
      "Normalization splits data into many small, non-duplicated tables — ideal for a transactional database that's constantly being updated, since each fact lives in exactly one place and stays consistent. Denormalization deliberately duplicates or combines data into fewer, wider tables to avoid joins at read time — ideal for analytics, where you're reading a lot (often scanning millions of rows) and want speed more than you want to save storage or avoid duplication. A warehouse's star schema is itself a form of intentional denormalization: dimension tables are joined directly to the fact table specifically to keep queries fast for BI tools, accepting some duplicated descriptive data as the tradeoff. The underlying rule of thumb: normalize where you're optimizing for consistent, frequent writes; denormalize where you're optimizing for fast, heavy reads.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["data quality", "validation", "testing", "monitoring"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you ensure data quality in a pipeline, so bad data doesn't silently corrupt downstream reports?",
    modelAnswer:
      "Add validation checks at each stage rather than trusting the data is clean because it came from a 'trusted' source. On ingest: confirm expected types and that required fields aren't missing. After loading: check row counts against expectations (a partial load looks like success but silently drops data), check for nulls in columns that shouldn't have them, check uniqueness on key columns, and check value ranges (a negative price or an impossible date is a sign something upstream broke). Reconcile totals against the source where possible, so you'd know if records got dropped or double-counted during transformation. Crucially, wire these checks into alerting — a failed check should page someone or block the pipeline, rather than just logging a warning nobody reads — because the danger with data quality issues specifically is that they fail silently: the pipeline 'succeeds,' the dashboard updates, and it just shows a wrong number that an analyst might trust without questioning.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["idempotency", "pipeline", "backfill", "retry"],
    type: "technical",
    difficulty: "medium",
    prompt: "Why does idempotency matter for a data pipeline, and how do you achieve it?",
    modelAnswer:
      "Pipelines fail — a source API times out, a job crashes partway through, a schema changes unexpectedly — and the standard recovery is to re-run the failed step. If that step isn't idempotent, re-running it can double-insert rows or double-count values that already made it through before the failure. You achieve idempotency by making steps safe to re-run rather than purely additive: use upserts (insert-or-update on a key) instead of blind appends, or delete-then-reinsert a specific partition (e.g., 'reload all of yesterday's data') rather than appending on top of whatever's already there. This is also what makes backfilling practical — reprocessing a past date range, either because it's new data being backfilled for the first time or because a bug was fixed and old data needs correcting — since a backfill is really just re-running the pipeline over a historical range, and that's only safe if each run is idempotent.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["airflow", "orchestration", "dag", "scheduling"],
    type: "technical",
    difficulty: "medium",
    prompt: "What does an orchestrator like Airflow actually do, and what is a DAG?",
    modelAnswer:
      "A real pipeline is rarely one step — it's extract, then transform, then load, often with sub-steps that depend on each other and need to run in the right order on a schedule. An orchestrator manages exactly that: you define the steps and their dependencies, and it schedules the pipeline, runs steps in the correct order, retries failed steps automatically, and alerts you when something breaks — instead of stitching together cron jobs and hoping nothing silently fails or runs out of order. A DAG (Directed Acyclic Graph) is just the formal name for that dependency structure: 'step B runs only after step A finishes,' 'steps C and D can run in parallel once B is done,' with no cycles (nothing depends on itself, directly or transitively). Airflow reads that DAG definition to know both what order to execute things in and what can safely run concurrently.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["dbt", "sql", "transformation", "testing"],
    type: "technical",
    difficulty: "medium",
    prompt: "What problem does dbt solve, and why has it become a standard tool for the transform step?",
    modelAnswer:
      "dbt handles the 'T' in ELT: instead of writing ad-hoc, hard-to-maintain transformation scripts, you write each transformation as a SQL SELECT statement, and dbt compiles and runs them into tables or views in the warehouse, automatically figuring out the correct dependency order between them. The real value is that it brings standard software engineering discipline to what used to be scattered SQL: version control (models live in Git like any other code), built-in and custom data tests (uniqueness, not-null, referential integrity checks that run automatically after a transform), and generated documentation showing how models depend on each other. That turns warehouse transformations from a pile of undocumented, unverified queries into something tested, documented, and repeatable — which is exactly the same 'catch problems automatically instead of an analyst finding a wrong number later' goal as data quality checks in general, just built directly into the transformation tool.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["batch", "streaming", "kafka", "real-time"],
    type: "technical",
    difficulty: "medium",
    prompt: "When would you use batch processing versus streaming for a data pipeline?",
    modelAnswer:
      "Batch processes data in chunks on a schedule — every hour, every night — which is simpler to build and reason about, and is entirely sufficient for most analytics and reporting use cases where a delay of minutes to hours doesn't matter. Streaming processes each event the moment it arrives, which you need when freshness genuinely has to be near-instant — live dashboards, fraud detection, real-time alerting. A tool like Kafka is the common backbone for streaming: producers publish events to a topic, consumers read them as they arrive, and it decouples the systems producing data from the systems consuming it while absorbing bursts in volume. The practical default is to start with batch, since it's simpler to build, operate, and debug, and only introduce streaming when there's a concrete requirement for near-real-time freshness that batch genuinely can't satisfy — reaching for streaming by default adds real operational complexity that most pipelines don't need.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["partitioning", "clustering", "query cost", "bigquery"],
    type: "technical",
    difficulty: "medium",
    prompt: "What do partitioning and clustering do for a warehouse table, and why do they matter for both speed and cost?",
    modelAnswer:
      "Partitioning splits a large table into separate physical chunks based on a column — commonly date — so a query filtered to a specific range (like 'last month') only scans the relevant partitions instead of the entire table's history. Clustering sorts the data within storage by columns that are commonly filtered on, so the warehouse can skip over irrelevant blocks of data even within a partition. Both reduce how much data actually has to be read to answer a query, which makes queries faster — and in warehouses that charge per amount of data scanned (BigQuery is the clearest example), it directly reduces cost too. Partitioning a large, frequently-queried table by date is typically one of the first and highest-leverage optimizations to reach for once query costs or latencies start climbing, since so many analytical queries naturally filter by a date range anyway.",
  },
  {
    topic: "Data Engineering / ETL Pipelines",
    skillKeywords: ["pipeline", "failure", "debugging", "incident"],
    type: "system-design",
    difficulty: "hard",
    prompt: "An overnight data pipeline failed, and the morning's dashboard is showing stale or missing data. Walk through how you'd handle it.",
    modelAnswer:
      "First, check the logs and the orchestrator's run history to find exactly which step failed and why — a bad or missing record from the source, an API timeout, an unexpected schema change from upstream, a failed data-quality check. Fix the actual cause (not just retry blindly) and re-run only the failed step and anything downstream of it, rather than reprocessing the entire pipeline from scratch — this is only safe to do without corrupting data if the steps are idempotent, which is exactly why idempotency matters day to day, not just in theory. Before declaring it resolved, check whether any partial or bad data already made it into downstream tables that people or dashboards read from, and correct it if so — a pipeline that 'recovers' but leaves corrupted data behind hasn't actually fixed the problem. Finally, add a check, alert, or test that would have caught this specific failure mode automatically, so the same class of failure surfaces immediately next time instead of being discovered again by someone staring at a stale dashboard.",
  },
];
