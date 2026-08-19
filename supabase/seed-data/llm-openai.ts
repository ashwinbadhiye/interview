import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "LLM / OpenAI Integration" topic. Generalized from
// personal interview-prep notes — no project names, company names, or
// first-person job history, just the reusable technical Q&A.
export const LLM_OPENAI_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "openai", "tokens", "context window", "gpt"],
    type: "technical",
    difficulty: "easy",
    prompt: "What does an LLM actually do under the hood, and what are tokens and a context window?",
    modelAnswer:
      "At its core, an LLM predicts the next token given everything that came before it — it's a pattern predictor, not a database of stored facts. Text is broken into tokens (roughly three-quarters of a word on average), and the context window is how many tokens the model can consider at once — both the input you send and the output it generates count against it, and most APIs bill per token. Understanding this explains a lot of LLM behavior: why long documents need to be chunked or summarized to fit the context window, why cost scales with prompt length, and why the model has no persistent memory between calls unless you explicitly pass prior conversation back in.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "temperature", "hallucination", "openai"],
    type: "technical",
    difficulty: "easy",
    prompt: "What does the temperature parameter control, and what is hallucination?",
    modelAnswer:
      "Temperature controls how deterministic versus random the model's next-token choice is. A temperature of 0 makes it pick the most likely token nearly every time, which is what you want for consistent, structured tasks like data extraction or JSON generation. Higher temperature adds randomness, which is useful for creative or varied writing but makes output less repeatable. Hallucination is when the model states something confidently and fluently that's simply wrong — it happens because the model is always generating the statistically plausible next token, not checking a fact against a source of truth. It isn't 'lying,' it just has no built-in mechanism to know what it doesn't know. The main mitigations are grounding answers in retrieved real data (RAG) or, for narrower behavior changes, fine-tuning — and for factual tasks, keeping temperature low helps too.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "structured output", "json schema", "function calling", "openai"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you get reliable, structured output from an LLM instead of free-form text you have to parse?",
    modelAnswer:
      "Ask for a fixed format — usually JSON against a defined schema — and keep temperature low so the output is consistent rather than creative. Modern LLM APIs support a structured-output mode where you pass a JSON schema and the API constrains generation to match it, which is far more reliable than prompting 'please respond in JSON' and hoping the model complies. Function/tool calling works similarly: you define the shape of arguments the model should produce, and the API enforces that shape. Even with structured-output modes, it's good practice to validate what comes back in your own code before using it — schemas cut most errors but you should never treat a model response as fully trusted input.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "cost", "latency", "caching", "openai"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you keep LLM API cost and latency under control as usage scales?",
    modelAnswer:
      "A few levers, usually combined. Cache responses to repeated or common questions so you're not re-paying for the same answer. Use a smaller, cheaper model for tasks that don't need the strongest model's reasoning — reserve the expensive model for the parts of the product where quality genuinely matters. Keep prompts tight and avoid stuffing in unnecessary context, since you pay per token on both input and output. Run slow LLM calls asynchronously, off the request path, so users aren't blocked waiting on a multi-second API round trip. And use prompt caching where the provider supports it, since repeated system prompts or shared context can be cached server-side to cut cost on subsequent calls. The general principle is: don't invoke the expensive model when a cheaper path — cache, smaller model, or no call at all — would do.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "openai", "rate limit", "resilience", "fallback"],
    type: "technical",
    difficulty: "medium",
    prompt: "How do you handle an LLM API being rate-limited or going down?",
    modelAnswer:
      "For transient failures — rate limits, brief timeouts — use retries with exponential backoff so a temporary blip doesn't surface as a user-facing error. For a sustained outage, have a fallback: a cached response, a simpler non-AI path, or a clear 'try again shortly' message, rather than letting the AI dependency take the whole feature or app down with it. The broader principle is to treat the LLM API like any other external dependency that can fail — design for graceful degradation instead of assuming it will always respond quickly and successfully.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "prompt injection", "security", "openai"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is prompt injection, and how do you defend against it?",
    modelAnswer:
      "Prompt injection is when a user crafts input designed to override your system instructions and get the model to do something you didn't intend — ignore its guardrails, reveal its system prompt, or take an action outside its intended scope. The core defense is to never blindly trust user input as if it were a trusted instruction: keep system instructions clearly separated from user content, keep them firm about what the model is and isn't allowed to do, and don't hand the model powerful tools or actions without independent validation and limits on what those tools can actually do. Treat any text that comes from a user the same way you'd treat untrusted input anywhere else in a system — validate and constrain it rather than assuming good faith.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "rag", "fine-tuning", "prompting"],
    type: "technical",
    difficulty: "medium",
    prompt: "When would you choose prompting, RAG, or fine-tuning to adapt an LLM to a task?",
    modelAnswer:
      "Prompting — just instructing the model in the request — is the default and cheapest option, and covers most tasks. RAG is the right tool when the model needs to answer using specific data it wasn't trained on — your documents, your product's data — you fetch the relevant pieces at query time and feed them in as context, without touching the model's weights. Fine-tuning means actually retraining the model's weights on your own examples, which is the heaviest option: it needs a real dataset and compute, and is best reserved for baking in a specific style, tone, or behavior that prompting and RAG can't reliably achieve. For most product use cases that need the model to 'know' specific facts or documents, RAG solves the problem without the cost and complexity of fine-tuning.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "evaluation", "quality", "hallucination"],
    type: "technical",
    difficulty: "hard",
    prompt: "How do you know whether an LLM-powered feature is actually good, beyond it looking impressive in a demo?",
    modelAnswer:
      "Two separate questions: do people actually use it and get value, and is the model's output itself correct and grounded rather than fabricated. For the latter, sample real conversations or outputs regularly and check them against ground truth, rather than relying on a single benchmark score that may not reflect your actual use case. Track where the feature fails, not just where it succeeds — failure cases usually tell you more about what to fix than the successes do. For a user-facing product, the strongest signal is behavioral: do people come back and use it again, does it measurably help the outcome it's meant to help with. Treat evaluation as an ongoing process, not a one-time check before launch, since model behavior and user needs both drift over time.",
  },
  {
    topic: "LLM / OpenAI Integration",
    skillKeywords: ["llm", "mlops", "llmops", "monitoring"],
    type: "technical",
    difficulty: "medium",
    prompt: "What's the difference between MLOps and what most application engineers do when they integrate LLM APIs?",
    modelAnswer:
      "MLOps is the discipline around training, versioning, deploying, and monitoring your own machine-learning models — tracking model versions, watching for data or performance drift, retraining pipelines. Most engineers who integrate LLM APIs like OpenAI or Anthropic aren't doing that at all — they're consuming a pre-trained model over an API and are responsible for a different set of concerns, sometimes called 'LLM ops': prompt versioning, response caching, cost and latency monitoring, and watching output quality over time. It's an important distinction to be able to state plainly in an interview — being strong at building products on top of LLM APIs doesn't imply experience training or operating models yourself, and conflating the two either overstates or understates what you actually know.",
  },
];
