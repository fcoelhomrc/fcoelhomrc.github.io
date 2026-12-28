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
    { slug: "rag-paper-search-architecture", title: "Designing a hybrid search engine for scientific papers" },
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
    { slug: "benchmarking-local-email-classifiers", title: "Benchmarking local decision models on CPU email triage" },
    { slug: "evaluating-triage-from-inbox-edits", title: "Turn user edits into an eval set" },
    { slug: "guarding-agent-escalations-and-traces", title: "Guardrails and OpenTelemetry traces for local agents" },
  ],
};

export const robotEvalSeries: Series = {
  title: "Evaluating humanoid robots with VLMs",
  parts: [
    { slug: "robot-grading-beyond-binary", title: "Why binary pass or fail breaks robot evaluation" },
    { slug: "vlm-robot-grader-architecture", title: "How we architected our final VLM robot grader" },
    { slug: "gcp-architecture-for-robot-eval", title: "Our Google Cloud architecture for zero-idle robot evaluation" },
    { slug: "selecting-open-vlms-for-cheaper-gpus", title: "Selecting open VLMs and squeezing inference onto cheaper GPUs" },
    { slug: "fitting-video-vlm-lora-on-cheap-gpus", title: "Debugging video-VLM LoRA on an L4, then scaling on an A100" },
    { slug: "your-robot-grader-is-grading-the-camera", title: "How a 12-line script hit 96% without watching the robot" },
    { slug: "why-small-vlms-break-under-json-grammars", title: "Why small open VLMs return empty JSON under strict grammars" },
  ],
};

export const mutualMachinesSeries: Series = {
  title: "Building Mutual Machines",
  parts: [
    { slug: "data-brokerage-starts-with-zero-egress-anonymisation", title: "Data brokerage starts with a zero-egress wall" },
    { slug: "why-rl-environments-need-zero-gpu-buyer-verification", title: "Why RL environments need zero-GPU buyer verification" },
  ],
};

export const allSeries: Series[] = [
  ragSeries,
  mediaSeries,
  assistantSeries,
  robotEvalSeries,
  mutualMachinesSeries,
];

export function findSeriesForSlug(slug: string): Series | undefined {
  return allSeries.find((series) => series.parts.some((part) => part.slug === slug));
}
