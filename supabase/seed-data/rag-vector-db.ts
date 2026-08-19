import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "RAG & Vector Databases" topic. Generalized from
// personal interview-prep notes — no project names, company names, or
// first-person job history, just the reusable technical Q&A.
export const RAG_VECTOR_DB_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "retrieval-augmented generation", "vector database", "embeddings", "llm"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is Retrieval-Augmented Generation (RAG), and why would you use it instead of just asking the LLM directly?",
    modelAnswer:
      "RAG is a pattern where you fetch relevant real information and hand it to the model as context before it answers, rather than letting it answer purely from what it learned during training. An LLM on its own can be confidently wrong about facts it never saw or that changed after training, especially private or domain-specific data. With RAG, you store your documents as embeddings in a vector database, and at query time you retrieve the most relevant pieces and inject them into the prompt so the model's answer is grounded in real data. It's essentially an open-book exam for the model instead of a closed-book guess. This makes answers more accurate, checkable, and up to date without retraining the model.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "vector database", "embeddings", "semantic search"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is an embedding, and why does it enable semantic search?",
    modelAnswer:
      "An embedding is a way of converting a piece of text into a list of numbers (a vector) that captures its meaning, produced by an embedding model. Texts with similar meaning end up with vectors that are close together in that numeric space, even if they don't share the same words. That's what makes semantic search possible: you can match 'the dog got its shots' against 'the animal was vaccinated' because their embeddings are close, whereas plain keyword search would miss it entirely. In a RAG pipeline, both the stored document chunks and the incoming question get embedded, and retrieval is just finding the chunks whose vectors are nearest to the question's vector.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "vector database", "embeddings", "llm"],
    type: "technical",
    difficulty: "medium",
    prompt: "Walk through the end-to-end RAG pipeline, step by step.",
    modelAnswer:
      "There are two phases. Indexing happens offline, done once (and updated incrementally as documents change): load the source documents, split them into overlapping chunks, run each chunk through an embedding model to get a vector, and store the chunk text, its vector, and metadata (source, page, section, owner) in a vector database. Querying happens online, per question: embed the user's question with the same embedding model used for the chunks, search the vector database for the most similar chunks (top-k), optionally re-rank those candidates for the best few, then build a prompt containing those chunks as context plus the question, instructing the model to answer only from that context. The LLM generates the answer, ideally with the source chunks cited so it's checkable. Keeping the embedding model and the generation model separate — one is small and cheap and just does text-to-vector, the other is the one that reasons and writes the answer — is an important distinction to call out.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "vector database", "chunking", "embeddings"],
    type: "technical",
    difficulty: "medium",
    prompt: "How does chunking strategy affect retrieval quality, and what tradeoffs do you consider when choosing chunk size?",
    modelAnswer:
      "Chunk too large and a single chunk mixes multiple topics, so its embedding becomes muddy and retrieval starts returning noisy or irrelevant matches. Chunk too small and you lose the surrounding context needed to actually answer the question, even if the right sentence gets retrieved. A common starting point is roughly 500-1000 characters (a few hundred tokens) per chunk with about 10-20% overlap between consecutive chunks, so a sentence or idea that falls on a chunk boundary isn't cut off from its context. Rather than splitting blindly by character count, it's better to split on natural boundaries — paragraphs, sentences, or document sections/headings — so each chunk tends to represent one coherent idea. The right numbers depend on document type (denser structured docs want smaller chunks, flowing prose can go larger) and should be tuned by testing against real questions, not guessed once and left alone.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["vector database", "pgvector", "pinecone", "weaviate", "postgresql"],
    type: "technical",
    difficulty: "medium",
    prompt: "How would you choose a vector database for a RAG system, and what are the tradeoffs between options like pgvector, Chroma/FAISS, and managed services like Pinecone or Weaviate?",
    modelAnswer:
      "The main axis is scale and operational overhead versus how much infrastructure you want to manage yourself. For small or early-stage projects, an embedded/in-process store like Chroma or FAISS (or pgvector if you're already running Postgres and want to avoid adding a new system) is attractive because there's no separate service to run and it's simple to ship. As data volume and query load grow, a managed vector database like Pinecone or Weaviate becomes more attractive because it handles scaling, indexing, and availability for you, at the cost of ongoing spend and vendor dependency. Functionally they all follow the same basic model — create a collection/index, add vectors with associated text and metadata, query for the nearest neighbors — so migrating between them later is a matter of infrastructure, not application logic. pgvector specifically is worth calling out because it lets you keep vectors alongside your relational data and avoid a second datastore, at some cost in raw ANN performance versus a purpose-built vector engine at very large scale.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["vector database", "hnsw", "ann", "indexing"],
    type: "technical",
    difficulty: "medium",
    prompt: "What does 'indexing' mean in the context of a vector database, and why is approximate nearest neighbor (ANN) search used instead of exact search?",
    modelAnswer:
      "Comparing a query vector against every stored vector one at a time (brute-force nearest neighbor) is accurate but doesn't scale — it gets too slow once you have millions of vectors. Vector databases instead build an index, commonly a graph-based structure like HNSW (Hierarchical Navigable Small World), that lets a query jump toward the likely-nearest vectors without scanning the entire dataset. This is Approximate Nearest Neighbor (ANN) search: you trade a small amount of accuracy for a large gain in query speed, which is the right tradeoff for most retrieval use cases where the top few results being 'approximately' the best is good enough. Index choice and any metadata filters applied alongside the index are major levers on both query latency and retrieval quality, so they're worth tuning deliberately rather than leaving at defaults.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "re-ranking", "cross-encoder", "vector database"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is re-ranking in a RAG pipeline, and why does it usually improve answer quality?",
    modelAnswer:
      "The initial vector search is fast but comparatively rough — it typically returns a wider candidate set (say the top 15-20 chunks) ranked by approximate similarity. Re-ranking is a second pass: a stronger model, often a cross-encoder, compares the query against each candidate more carefully and re-scores them, and you keep only the top few (3-5) after re-ordering. The idea is to cast a wide, cheap net first, then spend more compute carefully picking the best results from that smaller set. In practice this tends to be one of the highest-leverage changes you can make to a RAG system's answer quality, because a lot of retrieval error comes from the initial coarse ranking surfacing a mediocre chunk in place of the truly best one.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["hybrid search", "vector database", "bm25", "elasticsearch", "opensearch"],
    type: "technical",
    difficulty: "medium",
    prompt: "What is hybrid search, and when would you use it instead of pure vector similarity search?",
    modelAnswer:
      "Vector search finds results by semantic meaning, which is powerful for matching paraphrases and different wording, but it can miss exact terms — a product code, an ID number, a specific proper noun — because those don't carry much distinctive 'meaning' signal in embedding space. Keyword search (e.g., BM25) is the opposite: it nails exact term matches but misses semantically related content phrased differently. Hybrid search runs both approaches and combines their scores, giving you semantic understanding plus exact-match precision. This matters most for domains where users search by both concepts and exact identifiers — think support tickets referencing order numbers, or technical docs referencing specific API names — and some search engines (e.g., OpenSearch, Elasticsearch, Weaviate) support running both natively so you don't need to stitch two separate systems together.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "multilingual", "embeddings", "nlp"],
    type: "technical",
    difficulty: "hard",
    prompt: "A RAG system needs to handle messy, informal, or multilingual free-text input (e.g., casual notes typed in different languages). How would you design the pipeline to handle that well?",
    modelAnswer:
      "First, clean and normalize the input before it becomes a chunk — using an LLM to structure free-form, informal text into a consistent record format upfront tends to work better than trying to embed raw noisy text directly, since garbage in produces garbage retrieval. Second, choose an embedding model with genuine multilingual capability (many modern embedding models, including popular Hugging Face sentence-transformer variants, are trained across languages and place semantically similar text from different languages near each other in vector space), rather than assuming everything will be in one language. Third, keep the downstream generation model's instructions robust to language variation — telling it to answer in the user's language and to only use the provided context — so the multilingual handling happens at both the retrieval and generation layers, not just one. Finally, test retrieval quality specifically on multilingual and informal-phrasing queries as part of your evaluation set, since this is exactly the kind of edge case that looks fine in a demo with clean English text and breaks in production.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "hallucination", "llm", "grounding"],
    type: "technical",
    difficulty: "hard",
    prompt: "What are the common failure modes of a RAG system, and how do you prevent the model from hallucinating or answering outside the retrieved context?",
    modelAnswer:
      "Common failure modes include: retrieval failure (the right information exists but the wrong or irrelevant chunks get retrieved, often from poor chunking or a mismatched embedding model), grounding failure (the right chunks are retrieved but the model answers from its own prior knowledge instead of the provided context, effectively ignoring what it was given), and generation failure (the right context is retrieved but the model still misreads or misstates it). To reduce hallucination: instruct the model explicitly to answer only from the provided context and to say it doesn't know when the context doesn't cover the question, rather than guessing; set a similarity threshold on retrieval so that if nothing relevant is found, you don't force the model to answer from irrelevant chunks; use a low generation temperature for factual tasks; and where it matters, have the model cite which source chunk it used so the answer is independently checkable. It's also important to evaluate retrieval and generation separately with a test set of real questions and known-good answers — if an answer is wrong, you need to know whether retrieval missed the right chunk or the model had the right chunk and still got it wrong, because the fix is completely different in each case.",
  },
  {
    topic: "RAG & Vector Databases",
    skillKeywords: ["rag", "vector database", "scaling", "system design"],
    type: "system-design",
    difficulty: "hard",
    prompt: "How would you think about scaling a RAG system as data volume and user traffic grow significantly?",
    modelAnswer:
      "Several levers matter together. On the retrieval side, move from an embedded/in-process vector store to a managed, horizontally scalable vector database once volume and query concurrency outgrow a single-process setup, and make sure the index (e.g., HNSW) and any metadata filters are tuned so query latency doesn't degrade as the corpus grows. On the generation side, cache answers to frequent or repeated questions so you're not re-running the LLM for the same query, and put slow LLM calls behind a queue with async workers so requests don't block each other. Keep the API layer stateless so it can scale horizontally behind a load balancer. For multi-tenant systems, make sure metadata filtering (tagging every chunk with its owner/tenant and filtering at query time) scales correctly and doesn't become a bottleneck or, worse, a data-isolation bug. Finally, incremental indexing matters at scale: when a document changes, re-chunk and re-embed only that document rather than reprocessing the entire corpus, since full re-indexing becomes prohibitively expensive as data grows. Add monitoring early so you can see the actual bottleneck (retrieval latency, embedding throughput, LLM call latency, etc.) rather than guessing where to optimize.",
  },
];
