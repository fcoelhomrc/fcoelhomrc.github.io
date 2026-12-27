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
    { slug: "rag-synthetic-questions-topic-skew", title: "Balanced seeds still make skewed test sets" },
    { slug: "rag-reviewing-synthetic-questions", title: "Five silent bugs in synthetic RAG test sets" },
    { slug: "rag-retrieval-metrics-explained", title: "Recall, MRR, and nDCG in one worked example" },
    { slug: "rag-bm25-vs-embeddings-and-rrf", title: "Plain BM25 beat every embedding model alone" },
    { slug: "rag-rerankers-and-query-rewrites", title: "When rerankers and query rewrites hurt retrieval" },
    { slug: "rag-testing-an-llm-judge", title: "Test your LLM judge blind before trusting it" },
  ],
};

export const mediaSeries: Series = {
  title: "Self-hosted media on k3s and NixOS",
  parts: [
    { slug: "k3s-on-nixos-single-node", title: "Why k3s fits a single NixOS desktop" },
    { slug: "k3s-shared-storage-and-hardlinks", title: "One shared volume stops double disk usage" },
    { slug: "k3s-servicelb-and-vpn-killswitch", title: "Expose two homelab apps, lock five inside" },
    { slug: "k3s-idle-memory-and-disk-evictions", title: "Idle memory in k3s and the 5% disk wall" },
  ],
};

export const assistantSeries: Series = {
  title: "Local AI assistant on Kubernetes",
  parts: [
    { slug: "homelab-assistant-architecture", title: "Split a personal AI assistant into six pods" },
    { slug: "sharing-one-gpu-with-vllm-sleep", title: "Share one 16 GB GPU with vLLM sleep mode" },
    { slug: "email-triage-as-multiple-choice", title: "Frame email triage as multiple choice" },
    { slug: "evaluating-triage-from-inbox-edits", title: "Turn your own inbox edits into an eval set" },
    { slug: "guarding-agent-escalations-and-traces", title: "Cap Claude escalations and trace every turn" },
  ],
};
