import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "Flutter / Dart" topic. Generalized from personal
// interview-prep notes — no project names, company names, or first-person
// job history, just the reusable technical Q&A.
export const FLUTTER_DART_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "dart", "widget", "mobile"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is a widget in Flutter, and what's the difference between a stateless and a stateful widget?",
    modelAnswer:
      "In Flutter, everything on screen is a widget — text, a button, padding, even layout containers — and a UI is built by nesting widgets into a tree. A StatelessWidget just draws from the data it's given and never changes on its own; it re-renders only if a parent passes it new data. A StatefulWidget holds internal data that can change over time and calls setState (or an equivalent state-management mechanism) to trigger a re-render when that data updates. Dart is the language Flutter apps are written in, and Flutter renders its own pixels directly rather than wrapping native platform widgets, which is why a single Flutter codebase produces visually consistent apps on both Android and iOS.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "state management", "provider", "riverpod", "bloc"],
    type: "technical",
    difficulty: "medium",
    prompt: "When would you reach for setState versus Provider/Riverpod versus Bloc for state management in a Flutter app?",
    modelAnswer:
      "setState is for state that's local to a single widget — it's the simplest option and perfectly appropriate for a small screen where nothing outside that widget needs to know about the change. Provider and Riverpod solve the problem of sharing state across widgets without manually threading it down through every level of the tree (prop drilling) — they're a good middle ground for apps with a handful of screens sharing some state. Bloc is more structured and explicit — state changes flow through defined events in, state out — which pays off on larger apps with complex, multi-step flows where you want a predictable, testable state machine, but is more ceremony than a small app needs. The right call is to match the tool to the actual size and complexity of the app rather than defaulting to the most powerful option everywhere.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "dart", "async", "future", "futurebuilder"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do asynchronous operations, like a network call, work in Dart/Flutter, and how do you keep the UI responsive while one is in flight?",
    modelAnswer:
      "Dart uses Futures and async/await, conceptually the same as JavaScript promises — you mark a function async and await a Future without blocking the rest of the app, since Dart's event loop keeps handling UI and other work while the awaited call is pending. In the UI, you typically either use a FutureBuilder that rebuilds automatically based on the Future's state (loading, data, error), or manage a loading flag yourself and rebuild via setState/your state management solution when the result or an error comes back. The point either way is the screen shows a loading indicator while waiting, updates once data arrives, and catches and displays errors gracefully instead of letting an unhandled exception crash the app.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "race condition", "concurrency", "caching"],
    type: "technical",
    difficulty: "hard",
    prompt: "Multiple parts of a Flutter app can trigger the same expensive network fetch nearly simultaneously (e.g., a burst of user taps, or several widgets requesting the same data on load). How do you prevent redundant duplicate requests?",
    modelAnswer:
      "This is a classic race condition where several callers all miss a cache at the same moment and each independently fires its own request for the same underlying data — wasteful, slower than necessary, and can trip rate limits on the backing API. The fix is a single-flight pattern: track in-flight requests by key, and if a request for that key is already running, have subsequent callers await the same pending result instead of starting a new one. Once the original completes, every waiter resolves with that one result. The same idea applies at the UI level too — debouncing or guarding against a double-tap firing two overlapping fetches for the same action.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "testing", "unit test", "widget test"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you approach testing a Flutter app?",
    modelAnswer:
      "Unit tests cover the pure logic — services, data transformations, caching behavior — independent of any UI, and should mock external dependencies like network APIs so tests are fast, deterministic, and don't depend on real network access. Widget tests check that a screen renders correctly and responds to interaction (tapping a button, entering text) without needing a full device or emulator. The goal isn't 100% coverage for its own sake — it's proving the core logic works correctly and won't silently regress as the app changes, with extra attention on the trickiest, most bug-prone logic (concurrency, caching, state transitions) since that's where regressions are both most likely and most expensive to catch late.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "flavors", "ci/cd", "environment config"],
    type: "technical",
    difficulty: "medium",
    prompt: "What are 'flavors' in Flutter, and what problem do they solve?",
    modelAnswer:
      "Flavors let you build multiple distinct versions of the same app from a single codebase — typically a dev/staging build pointed at a test backend with a different app name, icon, and API keys, and a separate production build pointed at the real backend. This lets a team install the staging and production builds side by side on the same device without them clashing or accidentally hitting the wrong environment. It's the mobile-app equivalent of environment configuration (like separate .env files) on a backend service. Setting up flavors becomes worth doing as soon as there's a real dev/staging/production split to manage, and pairs naturally with CI/CD — a tagged build can automatically produce and upload the correct flavor.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "firebase", "backend-as-a-service"],
    type: "technical",
    difficulty: "easy",
    prompt: "How does a backend-as-a-service platform like Firebase typically fit into a Flutter app?",
    modelAnswer:
      "Firebase provides common backend building blocks without you having to run your own server: Authentication for login/signup flows, Firestore as a realtime NoSQL database, Cloud Messaging (FCM) for push notifications, plus analytics and crash reporting. For a small team or an early-stage product, that lets you ship features like login, data sync, and push notifications quickly without building and operating that infrastructure yourself. The tradeoff is the usual one for any managed platform: less operational overhead now, but you're coupled to that platform's data model and pricing as the app grows, so it's worth evaluating whether you'd need to migrate off it later if requirements outgrow what it offers.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "performance", "jank", "listview"],
    type: "technical",
    difficulty: "medium",
    prompt: "How would you diagnose and fix a Flutter app that feels janky or slow to scroll?",
    modelAnswer:
      "Start by finding what's actually rebuilding too often — a common cause of jank is a widget higher up the tree rebuilding and cascading rebuilds down to children that didn't actually need to change. Keep state as local as possible so a change doesn't ripple across the whole screen, mark widgets const where their output never changes so Flutter can skip rebuilding them, and avoid doing heavy computation directly on the UI thread during build. For long scrollable lists, use ListView.builder (or similar lazy-building list widgets) so only the currently visible items are built and rendered, instead of building the entire list upfront. It's the same underlying instinct as fixing a slow React page: find what's re-rendering more than necessary and stop it, rather than reaching for broad optimizations first.",
  },
  {
    topic: "Flutter / Dart",
    skillKeywords: ["flutter", "release", "app store", "play store", "ci/cd"],
    type: "technical",
    difficulty: "medium",
    prompt: "What's involved in building and releasing a Flutter app to the App Store and Google Play?",
    modelAnswer:
      "You produce a signed release build for each platform — an app bundle (AAB) for Google Play, an IPA for the App Store — built with the production configuration and the appropriate signing keys/certificates, then upload it through Play Console and App Store Connect respectively, including store listing metadata and passing each platform's review process. In a team setting, this is usually automated in CI/CD so that a tagged release triggers a build and upload automatically rather than a manual, error-prone process. Knowing the mechanics of signing, versioning, and each store's review requirements — not just how to write the app code — is what separates having shipped an app from having only built one locally.",
  },
];
