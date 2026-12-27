export interface SeriesPart {
  slug: string;
  title: string;
}

export interface Series {
  title: string;
  parts: SeriesPart[];
}

export const ragSeries: Series = {
  title: "Evaluating a RAG system, end to end",
  parts: [
    { slug: "rag-chunks-and-test-cases", title: "Why RAG evaluation starts with chunk ids" },
    { slug: "rag-synthetic-questions-topic-skew", title: "Why synthetic RAG test sets silently skew" },
    { slug: "rag-retrieval-metrics-explained", title: "Recall, MRR, and nDCG in one worked example" },
    { slug: "rag-bm25-vs-embeddings-and-rrf", title: "Plain BM25 beat every embedding model alone" },
    { slug: "rag-rerankers-and-query-rewrites", title: "When rerankers and query rewrites hurt retrieval" },
    { slug: "rag-testing-an-llm-judge", title: "Test your LLM judge blind before trusting it" },
  ],
};

export const mediaSeries: Series = {
  title: "Self-hosted Kubernetes on NixOS",
  parts: [
    { slug: "k3s-on-nixos-single-node", title: "Why k3s fits a single NixOS machine" },
    { slug: "k3s-servicelb-and-vpn-killswitch", title: "Expose two services, lock the rest inside" },
  ],
};

export const assistantSeries: Series = {
  title: "Running local AI systems",
  parts: [
    { slug: "sharing-one-gpu-with-vllm-sleep", title: "Share one GPU with vLLM sleep mode" },
    { slug: "email-triage-as-multiple-choice", title: "Frame LLM classification as multiple choice" },
    { slug: "evaluating-triage-from-inbox-edits", title: "Turn user edits into an eval set" },
    { slug: "guarding-agent-escalations-and-traces", title: "Guardrails and OpenTelemetry traces for local agents" },
  ],
};

export const robotEvalSeries: Series = {
  title: "Evaluating humanoid robots with VLMs",
  parts: [
    { slug: "robot-grader-rubrics-and-leaks", title: "Your robot grader is probably grading the camera" },
    { slug: "qwen-vlm-grammar-and-narrate-first", title: "Constrained decoding didn't break our VLM, token 4 did" },
    { slug: "qwen-video-grounding-and-proprioception", title: "More frames hurt our two-pass VLM, and sensors caught the judge" },
    { slug: "zero-idle-gcp-batch-for-ml", title: "Zero-idle ML infrastructure on GCP Batch" },
    { slug: "cutting-gcp-gpu-bills-for-video-vlms", title: "Where our GCP video-VLM budget actually went" },
    { slug: "fast-cheap-lora-sft-for-video-vlms", title: "Making video-VLM LoRA fine-tuning fast and honest" },
  ],
};

export const allSeries: Series[] = [
  ragSeries,
  mediaSeries,
  assistantSeries,
  robotEvalSeries,
];

export function findSeriesForSlug(slug: string): Series | undefined {
  return allSeries.find((series) => series.parts.some((part) => part.slug === slug));
}
