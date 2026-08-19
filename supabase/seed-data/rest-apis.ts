import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "REST APIs" topic. Generalized from personal
// interview-prep notes — no project names, company names, or first-person
// job history, just the reusable technical Q&A.
export const REST_APIS_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "REST APIs",
    skillKeywords: ["rest", "api design", "http", "backend"],
    type: "technical",
    difficulty: "easy",
    prompt: "What makes an API design 'RESTful,' and what does a clean REST API look like in practice?",
    modelAnswer:
      "Resource-based URLs — nouns like /users or /orders/123, not verbs in the path — paired with the right HTTP method to express the action: GET to read, POST to create, PUT/PATCH to update, DELETE to remove. Responses use status codes that actually reflect what happened (200 for success, 201 for created, 404 for not found, and so on) so a client can react programmatically instead of parsing a message string. Good REST APIs are also stateless (each request carries everything needed to handle it, no server-side session state), validate all input, paginate large collections instead of returning everything at once, get versioned so existing clients don't break when the API evolves, and keep a consistent error response shape across every endpoint.",
  },
  {
    topic: "REST APIs",
    skillKeywords: ["rest", "http status codes", "api"],
    type: "technical",
    difficulty: "easy",
    prompt: "What HTTP status codes would you return for: a resource successfully created, a request from an unauthenticated user, and a request for a resource that doesn't exist?",
    modelAnswer:
      "201 Created for a successful creation (typically with a Location header pointing to the new resource), 401 Unauthorized when the request lacks valid authentication, and 404 Not Found when the requested resource doesn't exist. It's worth distinguishing 401 from 403 Forbidden too — 401 means 'we don't know who you are' (missing or invalid credentials), while 403 means 'we know who you are, but you're not allowed to do this.' Using status codes correctly and consistently lets client code branch on the response code rather than string-matching error messages, which is more robust and lets error handling be generic across endpoints.",
  },
  {
    topic: "REST APIs",
    skillKeywords: ["rest", "api security", "jwt", "authentication"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you secure a REST API?",
    modelAnswer:
      "JWT (or an equivalent token-based scheme) on every protected route so requests are authenticated without server-side session storage. Validate and sanitize all input server-side — never trust what the client sends, even if the frontend also validates it. Serve everything over HTTPS so tokens and data aren't exposed in transit. Rate-limit endpoints to blunt abuse and brute-force attempts. Apply least-privilege access on the database so a compromised API credential can't do more damage than necessary. And never leak sensitive details — stack traces, internal error messages, whether a given username exists — in error responses, since that information helps an attacker more than it helps a legitimate client.",
  },
  {
    topic: "REST APIs",
    skillKeywords: ["rest", "idempotency", "http methods", "payments"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is idempotency in the context of an API, and why does it matter for something like a payment endpoint?",
    modelAnswer:
      "An idempotent request produces the same result no matter how many times it's sent — GET, PUT, and DELETE are naturally idempotent by the HTTP spec (repeating a DELETE on an already-deleted resource still leaves it deleted; repeating a PUT with the same body leaves the resource in the same state). POST is not naturally idempotent, which matters a lot for operations like charging a payment: if a client retries a POST because of a timeout or network blip, without protection you could charge the customer twice for what was actually one intended action. The standard fix is an idempotency key — the client generates a unique key per logical operation and sends it with the request, and the server recognizes a repeated key and returns the original result instead of performing the action again.",
  },
  {
    topic: "REST APIs",
    skillKeywords: ["rest", "api versioning", "backward compatibility"],
    type: "technical",
    difficulty: "medium",
    prompt: "Why and how would you version a REST API?",
    modelAnswer:
      "Versioning exists so you can change or improve an API without breaking clients that are already integrated against the current behavior. Common approaches are a version segment in the URL path (/v1/users, /v2/users), a custom request header, or content negotiation via the Accept header — URL-based versioning is the most common because it's the most visible and easiest for consumers to reason about. The underlying discipline matters more than the mechanism: treat a published API's request/response shape as a contract, add new optional fields rather than changing or removing existing ones where possible, and when a genuinely breaking change is unavoidable, ship it as a new version while keeping the old one running until clients have had time to migrate.",
  },
  {
    topic: "REST APIs",
    skillKeywords: ["rest", "pagination", "api design", "scaling"],
    type: "technical",
    difficulty: "medium",
    prompt: "Why should list endpoints be paginated, and what are the tradeoffs between offset-based and cursor-based pagination?",
    modelAnswer:
      "Returning an entire collection in one response doesn't scale — as the underlying table grows, the query gets slower, the payload gets larger, and most clients only need a page at a time anyway. Offset-based pagination (page/limit, or offset/limit) is simple to implement and lets a client jump to an arbitrary page, but it degrades on large tables (the database still has to scan and skip all the earlier rows) and can show duplicate or skipped rows if data is inserted or deleted between page requests. Cursor-based pagination returns an opaque pointer (typically derived from a sort key like an ID or timestamp) to fetch the next page from, which stays fast at scale and is stable against concurrent inserts/deletes, at the cost of not supporting random access to an arbitrary page number. For large or frequently-changing datasets, cursor-based pagination is generally the better choice.",
  },
  {
    topic: "REST APIs",
    skillKeywords: ["rest", "api design", "error handling"],
    type: "technical",
    difficulty: "easy",
    prompt: "Why does a consistent error response format matter across an API's endpoints?",
    modelAnswer:
      "If every endpoint shapes its errors differently — one returns a plain string, another an object with a 'message' field, another something else entirely — every client integration ends up writing bespoke error-handling code per endpoint, which is fragile and easy to get wrong. A consistent error shape (say, a stable object with a machine-readable error code, a human-readable message, and optionally field-level validation details) lets client code handle errors generically: check the status code and error code, branch accordingly, regardless of which endpoint produced it. It also makes the API easier to document and easier for other engineers to integrate against correctly on the first try.",
  },
];
