import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "TypeScript Depth" topic. Original content written to
// round out the question bank for a core candidate skill that wasn't covered
// by any existing topic — not sourced from personal interview-prep notes.
export const TYPESCRIPT_DEPTH_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "type inference", "structural typing"],
    type: "technical",
    difficulty: "easy",
    prompt: "TypeScript uses structural typing rather than nominal typing. What does that mean in practice, and how does it differ from languages like Java or C#?",
    modelAnswer:
      "In a nominally-typed language, two types are compatible only if one is explicitly declared to implement or extend the other — the type's name and declared relationship is what matters. TypeScript instead checks shape: if two objects have the same structure (the same properties with compatible types), TypeScript treats them as compatible even if they were declared as entirely separate, unrelated interfaces with no explicit relationship. So a function expecting `{ name: string }` will happily accept any object that has at least a `name: string` property, regardless of what interface (if any) it was declared with. This makes TypeScript flexible for gradually typing existing JavaScript and for working with plain object literals without needing to explicitly implement an interface everywhere, but it also means two types that look unrelated by name can be silently interchangeable, which occasionally surprises developers coming from nominally-typed languages who expect a type name mismatch to be an error even when the shapes happen to match.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "any", "unknown", "type safety"],
    type: "technical",
    difficulty: "easy",
    prompt: "What's the difference between `any` and `unknown`, and why is `unknown` generally the safer choice?",
    modelAnswer:
      "`any` opts a value out of type checking entirely — you can call any method, access any property, or pass it anywhere, and TypeScript won't complain, which means a mistake with an `any`-typed value produces no compile-time warning at all; it's effectively turning TypeScript off for that value. `unknown` also represents 'a value of any type,' but it's safe: TypeScript won't let you do anything with an `unknown` value — call a method on it, access a property, pass it to a function expecting a specific type — until you've narrowed it to a more specific type first, through a type guard, an `instanceof` check, or a runtime validation library. This makes `unknown` the correct choice for genuinely-unknown input, like the parsed body of an HTTP request or the result of `JSON.parse()`: you're forced to validate the shape before using it, rather than trusting it blindly. `any` should be reserved for rare cases where you deliberately need to bypass the type system (interop with an untyped library, for instance), not used as a default escape hatch whenever a type is inconvenient to express.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "generics", "reusable types"],
    type: "technical",
    difficulty: "medium",
    prompt: "What problem do generics solve in TypeScript, and can you give an example of when you'd reach for one?",
    modelAnswer:
      "Generics let you write a function, type, or class that works with multiple types while still preserving the specific type information through to the result — instead of writing the same logic once per concrete type, or falling back to `any` and losing type safety entirely. A common example: a function `function firstOrNull<T>(items: T[]): T | null` works correctly for an array of any type, and critically, calling it with a `User[]` gives you back a value typed as `User | null`, not `any` — the caller gets full type safety and autocomplete on the result without the function needing to know about `User` specifically. Generics show up constantly in real code: a typed API client function like `fetchJson<T>(url: string): Promise<T>` lets every call site specify what shape it expects back; a generic `Repository<T>` pattern gives you the same CRUD operations across different entity types with full type safety on each. The underlying idea is always the same — write the logic once, but let the specific type flow through as a parameter so nothing gets lost to `any`.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "union types", "discriminated union", "narrowing"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is a discriminated union, and why is it a useful pattern for modeling state that can be one of several distinct shapes (e.g., a data-fetching state: loading, success, or error)?",
    modelAnswer:
      "A discriminated union is a union of object types that all share a common literal property (the 'discriminant' or 'tag') with a different literal value in each variant — for example `{ status: \"loading\" } | { status: \"success\", data: User } | { status: \"error\", message: string }`. Because each variant has a different literal value for `status`, TypeScript can narrow the type automatically once you check that field: inside an `if (state.status === \"success\")` block, TypeScript knows `state.data` exists and is a `User`, without needing a manual type assertion. This is a meaningfully better pattern than modeling the same state with a single object that has optional fields for every possible variant (`{ loading?: boolean, data?: User, error?: string }`), because that shape allows invalid combinations to exist — nothing stops `data` and `error` from both being set at once, or neither being set, and every consumer has to defensively check multiple optional fields to figure out what state it's actually in. A discriminated union makes invalid states literally unrepresentable — you can't accidentally construct a value that's simultaneously 'loading' and has `data`, because the type system won't allow it — which eliminates a whole category of bugs at compile time instead of catching them at runtime, if you catch them at all.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "runtime validation", "zod", "type safety"],
    type: "technical",
    difficulty: "medium",
    prompt: "TypeScript types are erased at compile time and provide no runtime guarantees. Where does this matter in practice, and how do you handle it?",
    modelAnswer:
      "TypeScript's type checking happens entirely during compilation — the emitted JavaScript has no types in it at all, so at runtime there's nothing actually verifying that a value matches its declared type. This matters most at the boundaries of your application, where data enters from outside TypeScript's control: an HTTP request body, a query parameter, the response from an external API, a value read from a database, `JSON.parse()` output. You can declare that request body as type `{ email: string }` all you want, but that's just telling the compiler what you expect — it does nothing to stop a malformed or malicious request from actually arriving with the wrong shape at runtime, and TypeScript will not catch that, because by the time the code runs, the type annotation is already gone. The fix is runtime validation at exactly those boundaries: a library like Zod lets you define a schema once and both validate untrusted data against it at runtime and derive the exact TypeScript type from that same schema (avoiding the common mistake of hand-writing a type and a separate runtime validator that can quietly drift out of sync with each other). The practical rule: trust TypeScript's compile-time types for data that originated inside your own already-typed code, but validate at runtime anywhere data crosses from an untyped or external source into your typed code.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "utility types", "partial", "pick", "omit"],
    type: "coding",
    difficulty: "easy",
    prompt: "Given `interface User { id: string; name: string; email: string; role: string }`, write a type for a user-update request that should allow updating name and email but not id or role, and make both optional since a client might only update one field.",
    modelAnswer:
      "`type UserUpdate = Partial<Pick<User, \"name\" | \"email\">>;` — `Pick<User, \"name\" | \"email\">` first narrows `User` down to just those two properties, producing `{ name: string; email: string }`, and `Partial<...>` then makes every property in that result optional, giving `{ name?: string; email?: string }`. This is preferable to writing a brand-new interface from scratch because it's derived directly from the source-of-truth `User` type — if a field on `User` is later renamed, TypeScript will immediately flag anywhere the derived type referenced the old name, whereas a hand-written parallel type would silently drift out of sync and only be caught by a bug later. `Omit<User, \"id\" | \"role\">` combined with `Partial<...>` would achieve the same practical result here by excluding rather than including — the choice between `Pick` and `Omit` usually comes down to whichever one requires listing fewer field names for the specific case.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "strict mode", "null checks", "tsconfig"],
    type: "technical",
    difficulty: "medium",
    prompt: "What does TypeScript's `strict` compiler flag actually enable, and why does `strictNullChecks` specifically catch a whole category of real bugs?",
    modelAnswer:
      "`strict` in tsconfig.json is a bundle flag that turns on a set of stricter individual checks together — including `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, and several others — rather than being one specific check itself. `strictNullChecks` is usually the most impactful one in practice: without it, `null` and `undefined` are considered valid values for every type, so a value typed as `string` could actually be `null` at runtime with the compiler never warning you, and every property access or method call is a potential 'cannot read property of null' crash the type system did nothing to prevent. With `strictNullChecks` on, `null` and `undefined` are only assignable to a type if you explicitly include them (`string | null`), which means the compiler forces you to handle the null/undefined case — with an explicit check, optional chaining, or a non-null assertion where you're certain — everywhere a value could genuinely be absent, at the exact point you're about to use it, rather than the absence surfacing as a runtime crash somewhere downstream. It's one of the highest-leverage flags to enable, because 'forgot to handle the null case' is one of the most common bug categories in JavaScript codebases generally, and it's exactly the class of error static typing is best positioned to catch.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "type vs interface", "declaration merging"],
    type: "technical",
    difficulty: "easy",
    prompt: "When would you use `interface` versus `type` in TypeScript, given that they overlap heavily in what they can express?",
    modelAnswer:
      "For a plain object shape, they're largely interchangeable, and many teams pick one as a house style and use it consistently rather than agonizing over the choice case by case. The meaningful differences: `interface` supports declaration merging — declaring the same interface name twice in the same scope merges the two declarations into one combined interface, which is occasionally useful for extending a third-party library's types but can also happen accidentally and confusingly if unintended. `type` can express things `interface` cannot, like a union (`type Status = \"loading\" | \"success\" | \"error\"`), an intersection combining unrelated types, a mapped type, or a conditional type — so anywhere you need a union or a more complex type-level computation, you need `type`. A reasonable practical default: use `interface` for object shapes that represent an entity or a component's props (especially in a codebase that might extend them later), and use `type` for unions, intersections, and anything that isn't a plain object shape — but the more important thing than which specific convention you pick is that a codebase is consistent about it, since a mix of both used inconsistently for the same kind of thing adds noise without adding value.",
  },
  {
    topic: "TypeScript Depth",
    skillKeywords: ["typescript", "async", "promise", "type inference"],
    type: "coding",
    difficulty: "medium",
    prompt: "Write a typed wrapper function `safeFetch<T>` that calls `fetch`, parses the JSON response, and returns either `{ ok: true, data: T }` or `{ ok: false, error: string }` instead of throwing — and explain why this return shape is preferable to just letting errors throw.",
    modelAnswer:
      "```typescript\nasync function safeFetch<T>(url: string): Promise<{ ok: true; data: T } | { ok: false; error: string }> {\n  try {\n    const res = await fetch(url);\n    if (!res.ok) {\n      return { ok: false, error: `Request failed with status ${res.status}` };\n    }\n    const data = (await res.json()) as T;\n    return { ok: true, data };\n  } catch (err) {\n    return { ok: false, error: err instanceof Error ? err.message : \"Unknown error\" };\n  }\n}\n```\nThis is a discriminated union return type (`ok: true` vs `ok: false` as the discriminant), which means every call site is forced by the type system to check `result.ok` before it can access `result.data` — TypeScript won't allow accessing `data` on the `ok: false` branch, since that field doesn't exist there. That's a meaningful improvement over letting the function throw on failure: a thrown error is invisible in the function's type signature — nothing about `Promise<T>` tells a caller that this can fail, so it's easy to forget the try/catch entirely and let an unhandled rejection propagate. Encoding success and failure directly in the return type makes the failure case visible and impossible to silently ignore at the type level, at the cost of every call site needing an explicit `if (result.ok)` check rather than relying on try/catch — a worthwhile tradeoff for functions like network calls where failure is a routine, expected outcome rather than a truly exceptional one. Note the `as T` on the parsed JSON is still just a type assertion, not a runtime guarantee — for anything from an untrusted or external API, this would ideally be paired with runtime schema validation (e.g., via Zod) rather than trusting the cast.",
  },
];
