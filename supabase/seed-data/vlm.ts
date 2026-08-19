import type { QuestionBankEntry } from "../../src/lib/types";

// Seed content for the "VLM (Vision-Language Models)" topic. The first three
// entries are generalized from personal interview-prep notes; the remaining
// entries are original questions written to round out this topic (see the
// project's seed-data authoring notes) rather than sourced from those notes.
export const VLM_QUESTIONS: Omit<QuestionBankEntry, "id">[] = [
  {
    topic: "VLM (Vision-Language Models)",
    skillKeywords: ["vlm", "vision language model", "multimodal", "gpt-4o", "gemini"],
    type: "technical",
    difficulty: "easy",
    prompt: "What is a Vision-Language Model (VLM), and how does using one differ from a text-only LLM call?",
    modelAnswer:
      "A VLM is a model that understands both images and text together — you can show it a photo and ask a question about it, and it reasons over the visual content the same way a text LLM reasons over words. Several major model providers now ship multimodal models (GPT-4o, Gemini, Claude, among others) that handle vision natively rather than needing a separate specialized vision pipeline. Practically, calling a VLM follows the same pattern as any LLM API call — you send a request and get back a text response — except part of the input is image data instead of, or alongside, text. That makes it straightforward to add to a product that already integrates an LLM API, without needing to train a custom computer-vision model from scratch.",
  },
  {
    topic: "VLM (Vision-Language Models)",
    skillKeywords: ["vlm", "image classification", "computer vision", "product design"],
    type: "technical",
    difficulty: "medium",
    prompt: "You need to build a feature where a user photographs a real-world problem (e.g., a damaged product, a plant disease, a defect) and gets an automated diagnosis. How would you approach building it?",
    modelAnswer:
      "There are two viable paths, and they trade off speed-to-ship against long-term accuracy. The fastest path is to use an existing multimodal LLM/VLM — GPT-4o, Gemini, or similar — that can look at the photo directly and identify the likely issue, then ground the follow-up advice in a curated knowledge base (effectively RAG, but triggered by an image instead of text). The more accurate long-term path is to train a dedicated image classifier on a large labeled dataset specific to the problem domain, but that requires collecting and labeling substantial real-world data first, which most products don't have on day one. The pragmatic approach is to start with the general-purpose VLM to ship quickly, collect real user photos and feedback as the feature runs, and consider training a specialized model later once there's enough labeled data to justify it.",
  },
  {
    topic: "VLM (Vision-Language Models)",
    skillKeywords: ["vlm", "confidence", "safety", "product design"],
    type: "technical",
    difficulty: "medium",
    prompt: "When a VLM-based diagnosis feature could lead to a costly real-world decision if wrong (e.g., a medical, agricultural, or safety-related judgment call), how should you frame the model's output to the user?",
    modelAnswer:
      "Keep the framing probabilistic and cautious rather than presenting the model's guess as a confident, final diagnosis — something like 'this looks like X, here's what to check or who to consult' rather than stating it as settled fact. The model is doing pattern matching on an image, and a wrong call carries a real cost when the downstream action is expensive, risky, or hard to reverse. This is a case where product framing matters as much as the underlying model quality: even a good VLM will occasionally be wrong, so the interface and copy need to communicate uncertainty honestly, offer a path to human/expert follow-up for high-stakes cases, and avoid language that reads as authoritative when it isn't.",
  },
  {
    topic: "VLM (Vision-Language Models)",
    skillKeywords: ["vlm", "image tokens", "cost", "resolution"],
    type: "technical",
    difficulty: "medium",
    prompt: "How does sending an image to a VLM API affect cost and latency compared to a text-only request, and what can you control about that?",
    modelAnswer:
      "Images get converted into tokens the same way text does — typically by tiling the image into fixed-size chunks and encoding each chunk — so a higher-resolution image or a larger number of images in one request consumes proportionally more tokens, and cost and latency scale with that. Most provider APIs let you control resolution or a 'detail' level per image, trading fidelity for cost: a low-detail setting downsamples the image before encoding it into fewer tokens, which is fine for tasks like coarse classification but can lose the fine detail needed for something like reading small text or spotting a subtle defect. Practical levers: only send images at the resolution the task actually needs rather than the original full-resolution upload, avoid sending multiple images when one crop or one representative frame would do, and cache or reuse a description of an image rather than re-sending and re-analyzing the same image on every follow-up turn of a conversation.",
  },
  {
    topic: "VLM (Vision-Language Models)",
    skillKeywords: ["vlm", "ocr", "document extraction", "structured output"],
    type: "technical",
    difficulty: "medium",
    prompt: "You need to extract structured data (line items, totals, dates) from photographed receipts or invoices. Would you use a VLM, a traditional OCR engine, or both?",
    modelAnswer:
      "A traditional OCR engine (like Tesseract or a cloud OCR API) is purpose-built to extract raw text and its position from an image accurately and cheaply, but it has no understanding of what that text means — it can tell you the string '42.50' appeared near the bottom right, not that it's the total. A VLM can reason about layout and semantics directly — asked to extract 'the total amount' from a receipt photo, it can identify the right number even without an explicit OCR step, but it's more expensive per call, slower, and can still occasionally misread a character a dedicated OCR engine would get right, especially on lower-quality photos. In practice, a strong combined approach is to run OCR first to get accurate raw text (and optionally bounding boxes), then hand that extracted text — plus the image if layout matters — to an LLM/VLM with a defined output schema to structure it into the fields you actually need. That gets OCR's raw accuracy on the actual characters plus the model's ability to understand structure and semantics, generally more reliably and cheaply than asking a VLM to do the whole job from the raw image alone.",
  },
  {
    topic: "VLM (Vision-Language Models)",
    skillKeywords: ["vlm", "evaluation", "testing", "image quality"],
    type: "technical",
    difficulty: "hard",
    prompt: "How would you evaluate whether a VLM-based feature is reliable enough to ship, and what real-world conditions tend to break it that a clean demo won't reveal?",
    modelAnswer:
      "Build a test set of real, varied images — not just the clean, well-lit examples used to build the demo — with known-correct answers, and measure accuracy against that set the same way you'd evaluate any classifier, tracking it over time as the prompt or model changes. The conditions that reliably break vision models in production but rarely show up in a demo: poor lighting or glare, blurry or low-resolution phone photos, unusual angles or partial occlusion, multiple relevant objects in one frame when the model expects one, and images that are technically valid but outside the training distribution the model was strong on (a rare product variant, a non-English label). It's worth deliberately collecting or synthesizing examples of exactly these failure conditions for the test set rather than only testing on ideal inputs, since that's precisely the gap between 'worked great in the demo' and 'breaks constantly in the hands of real users.' Where the cost of a wrong answer is high, pair the accuracy evaluation with a calibration check too — does the model's confidence (or your downstream confidence framing) actually track with how often it's right, so a low-confidence case can be routed to a fallback instead of presented as a firm answer.",
  },
];
