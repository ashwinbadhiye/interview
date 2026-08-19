import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "React / Next.js" topic. Original content written to
// round out the question bank for a core candidate skill that wasn't covered
// by any existing topic — not sourced from personal interview-prep notes.
export const REACT_NEXTJS_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "React / Next.js",
    skillKeywords: ["react", "state", "props", "components"],
    type: "technical",
    difficulty: "easy",
    prompt: "What's the difference between props and state in React, and how does that difference affect how you design a component?",
    modelAnswer:
      "Props are data passed into a component from its parent — the component receiving them treats them as read-only input, the same way a function treats its arguments. State is data a component owns internally and can change over time, and changing it triggers a re-render. The practical design implication is where data should 'live': if two sibling components need the same piece of data, or a parent needs to react to a change happening in a child, that data belongs as state in their common ancestor and gets passed down as props — this is often called 'lifting state up.' A component that only needs to display data it's given, with no internal changing state, is simpler to reason about and test than one juggling its own state, so a common design instinct is to keep as much of the tree 'dumb' (props-only) as possible and concentrate state management in fewer, higher-level components.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["react", "hooks", "useeffect", "lifecycle"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is useEffect for, and what's the most common mistake developers make with its dependency array?",
    modelAnswer:
      "useEffect lets a component run side effects — anything that reaches outside of pure rendering, like fetching data, subscribing to an event, or manually manipulating the DOM — after React has committed a render to the screen. The dependency array controls when it re-runs: React compares the values in that array between renders, and only re-runs the effect if one of them changed. The most common mistake is an incomplete or incorrect dependency array — omitting a value the effect actually uses (React's linter will usually warn about this) causes the effect to run with a stale closure over an old value, a classic source of bugs where an effect seems to 'not see' a recent state update. The fix is almost always to include everything the effect actually references, and if that causes the effect to re-run too often, that's usually a sign the logic should be restructured (e.g., moving a value into a ref if it genuinely shouldn't trigger a re-run, or splitting one effect into several with narrower dependencies) rather than suppressing the lint rule.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["react", "rendering", "key prop", "list", "reconciliation"],
    type: "technical",
    difficulty: "medium",
    prompt: "Why does React ask for a unique 'key' prop when rendering a list, and what goes wrong if you use the array index as the key?",
    modelAnswer:
      "React uses the key to match elements between renders during reconciliation — it's how React figures out which items in a new render correspond to which items from the previous render, so it can update, reorder, or remove exactly the right DOM nodes instead of tearing down and rebuilding the whole list every time. A stable, unique key (typically an ID from the underlying data) lets React correctly preserve component state and DOM state (like an input's focus or a form's typed value) across reorders. Using the array index as the key works fine only if the list never reorders, is never filtered, and items are never inserted or removed from the middle — the moment any of those happen, the index no longer identifies 'the same item' consistently, and React can misattribute state between items: a form field's typed text can jump onto the wrong row, or a component can re-mount unnecessarily and lose its internal state. The rule of thumb is to always use a stable identifier from the data as the key, and treat the index as a last resort only for genuinely static, never-reordered lists.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["react", "memo", "usememo", "usecallback", "performance"],
    type: "technical",
    difficulty: "medium",
    prompt: "When would you reach for React.memo, useMemo, or useCallback — and when is reaching for them premature?",
    modelAnswer:
      "All three exist to skip unnecessary work: React.memo skips re-rendering a component if its props haven't changed, useMemo skips recomputing an expensive value if its dependencies haven't changed, and useCallback skips creating a new function reference on every render (which matters because a new function reference passed as a prop would otherwise defeat React.memo on the child receiving it, or unnecessarily re-trigger a useEffect that depends on it). They're worth reaching for when you've identified an actual performance problem — a component doing genuinely expensive rendering work, or re-rendering visibly too often in a way that's measurably slow — not by default on every component. Adding them everywhere preemptively has a real cost: each one adds a dependency array to keep correct (an easy source of subtle bugs if it drifts out of sync with what the code actually uses), adds a small amount of memory and comparison overhead, and adds cognitive overhead reading the code. The practical default is to write the straightforward version first, measure with the React DevTools profiler if something feels slow, and add targeted memoization only where profiling actually shows it helps.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["next.js", "app router", "server components", "client components"],
    type: "technical",
    difficulty: "medium",
    prompt: "In the Next.js App Router, what's the difference between a Server Component and a Client Component, and how do you decide which a given component should be?",
    modelAnswer:
      "In the App Router, every component is a Server Component by default — it renders on the server, its code (and any server-only dependencies, like a database client) never ships to the browser, and it can be an async function that awaits data directly. Adding the `\"use client\"` directive at the top of a file marks that component (and everything it imports) as a Client Component — it renders in the browser, can use state, effects, and browser-only APIs, and can respond to user interaction like clicks and input. The decision comes down to what the component actually needs: if it just needs to fetch and display data with no interactivity, keep it a Server Component — it's faster (no extra JS shipped to the client for it) and can access server-side resources directly. The moment a component needs useState, useEffect, event handlers, or any browser-only API, it has to be a Client Component. A common and effective pattern is keeping data-fetching parent components as Server Components and pushing only the genuinely interactive leaf pieces (a button, a form, a dropdown) down into small Client Components, rather than marking an entire page \"use client\" by default.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["next.js", "rendering", "ssr", "ssg", "isr"],
    type: "technical",
    difficulty: "medium",
    prompt: "What are the different rendering strategies Next.js offers (static, server-rendered, and incremental), and how do you choose between them for a given page?",
    modelAnswer:
      "Static rendering generates the page's HTML at build time — it's the fastest to serve since it's just a pre-built file served from a CDN, and it's the right choice for content that's the same for every visitor and doesn't change often (a marketing page, a blog post). Server-side rendering generates the HTML fresh on every request — necessary when the page's content genuinely depends on per-request data (a logged-in user's dashboard, search results based on query parameters) that can't be known ahead of time. Incremental Static Regeneration sits between the two: the page is served as static (fast) but Next.js regenerates it in the background after a specified time interval or on demand, so content that changes occasionally (a product page with a price that updates a few times a day) can be mostly-static without needing a full rebuild-and-redeploy every time the underlying data changes. The decision is really about data freshness requirements versus performance: default to static wherever content doesn't depend on the specific request, reach for full server rendering only where it genuinely must reflect per-request or per-user state, and use ISR as a middle ground for content that changes on a knowable cadence.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["next.js", "server actions", "mutations", "forms"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is a Next.js Server Action, and why does it need its own authorization check rather than relying on the page it's called from already being protected?",
    modelAnswer:
      "A Server Action is a function marked `\"use server\"` that runs on the server but can be called directly from a Client Component — commonly used for form submissions and other mutations — without hand-building a separate API route for every action. Under the hood, Next.js exposes it as a callable endpoint, which means it can be invoked directly with a crafted POST request, independent of whichever page's UI happens to reference it in the client bundle. If the only protection is that the page rendering the form checks auth before showing the form, that check never runs for a request that skips the UI entirely and hits the Server Action's endpoint directly — the page-level check and the action's actual execution are two separate code paths. So the action itself needs to independently verify the caller is authenticated and authorized to perform that specific operation, every time it runs, rather than trusting that 'if they got here, the page already checked.' This mirrors the general rule for any server-side mutation endpoint in any framework: authorization has to be enforced at the point where the effect actually happens, not just at the point where a UI happens to be rendered.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["react", "context", "state management", "prop drilling"],
    type: "technical",
    difficulty: "medium",
    prompt: "When would you reach for React Context versus a dedicated state management library, versus just passing props down?",
    modelAnswer:
      "Plain props work fine as long as the data only needs to flow a few levels deep — it's the simplest, most explicit option and should be the default. Prop drilling becomes a real problem when data needs to pass through several layers of components that don't themselves use it, just to reach a deeply nested consumer — at that point Context lets you avoid threading it through every intermediate layer manually. Context is a good fit for data that's genuinely global-ish and changes relatively infrequently — the current theme, the authenticated user, a locale setting — but it's not optimized for high-frequency updates, since every consumer of a context re-renders whenever the context value changes, which can become a performance problem if you put fast-changing state (like form input on every keystroke) into a broad context. A dedicated state management library (Zustand, Redux, Jotai, or similar) becomes worth the added dependency when the application has substantial genuinely-shared, frequently-updated state with complex update logic, or when you need capabilities Context doesn't give you out of the box, like fine-grained subscriptions (a component only re-rendering when the specific slice of state it reads changes) or time-travel debugging. The general order of escalation: local state first, lift state up next, Context for infrequently-changing global-ish values, a state library only once the complexity genuinely justifies it.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["react", "controlled component", "forms", "uncontrolled"],
    type: "technical",
    difficulty: "easy",
    prompt: "What's the difference between a controlled and an uncontrolled form input in React?",
    modelAnswer:
      "A controlled input's value is driven entirely by React state — the input's `value` prop is set from state, and an `onChange` handler updates that state on every keystroke, so React is the single source of truth for what the input currently shows. An uncontrolled input manages its own value internally in the DOM the normal HTML way, and React only reads its current value when needed (typically via a ref), rather than tracking every keystroke in state. Controlled inputs make validation, conditional disabling, and keeping multiple inputs in sync straightforward, since you always have the current value in state to work with — the tradeoff is a re-render on every keystroke, which is rarely a real performance problem in practice but is worth knowing about. Uncontrolled inputs avoid that per-keystroke re-render and are simpler for straightforward forms where you only need the value on submit, at the cost of not having live access to the value for things like real-time validation feedback as the user types.",
  },
  {
    topic: "React / Next.js",
    skillKeywords: ["next.js", "data fetching", "waterfall", "loading state"],
    type: "system-design",
    difficulty: "hard",
    prompt: "A page in a Next.js app is slow to load because it fetches data in several sequential steps (fetch the user, then fetch the user's org, then fetch the org's data) before rendering anything. How would you diagnose and fix this?",
    modelAnswer:
      "This is a request waterfall: each fetch waits for the previous one to finish before starting, so the total time is the sum of every step's latency rather than the time of the slowest single step. The first thing to check is whether the fetches are actually dependent on each other's results — if fetching the org's data genuinely requires knowing the org ID from the previous fetch, some sequencing is unavoidable, but if the delay comes from unrelated data being fetched sequentially out of habit rather than necessity, those calls should run in parallel (e.g., with `Promise.all`) instead. Where a page has any waterfall of genuinely dependent fetches, a Server Component in the App Router can help by moving the whole chain to the server, cutting out the network round-trip latency between the browser and server that a client-side sequential fetch chain would otherwise pay for each step. For the parts of the page that don't depend on the slow chain, wrapping them in Suspense boundaries lets Next.js stream that content to the user immediately while the slower data is still loading, rather than blocking the entire page behind the single slowest fetch — showing a fast skeleton or partial page beats a blank screen for the full duration of the worst-case fetch chain. And as with any performance problem, it's worth actually measuring which specific fetch is the slow one (via the Network tab or server-side timing) before restructuring anything, rather than guessing.",
  },
];
