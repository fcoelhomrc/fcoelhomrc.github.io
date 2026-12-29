export const organization = {
  name: "Mutual Machines",
  id: "https://mutualmachines.ai/#org",
  url: "https://mutualmachines.ai/",
  contactUrl: "https://mutualmachines.ai/contact",
  dataPartnersUrl: "https://mutualmachines.ai/data-partners",
  description:
    "A data research lab turning real-world workflows into RL environments, private evaluations, and training systems for AI.",
} as const;

export const mutualMachinesMarkRects = [
  [0, 0, 75, 75],
  [587, 0, 75, 75],
  [297, 2, 71, 71],
  [75.5, 81.5, 51, 51],
  [536.5, 81.5, 51, 51],
  [254.5, 83.5, 46, 46],
  [364.5, 83.5, 46, 46],
  [130.5, 140.5, 44, 44],
  [216, 140.5, 44, 44],
  [489, 140.5, 44, 44],
  [405, 141, 43, 43],
  [30, 142, 41, 41],
  [593, 142, 41, 41],
  [165, 193.5, 62, 62],
  [437, 193.5, 62, 62],
  [31.5, 221.5, 38, 38],
  [594, 221.5, 38, 38],
  [77, 264.5, 48, 48],
  [227, 264.5, 48, 48],
  [387.5, 264.5, 48, 48],
  [538, 264.5, 48, 48],
  [292.5, 312, 78, 78],
  [0.5, 314, 74, 74],
  [587.5, 314, 74, 74],
] as const;

export const profile = {
  name: "Felipe Coutinho",
  role: "Co-Founder",
  location: "Porto, Portugal",
  summary:
    "I co-founded Mutual Machines, where we build the environments, evaluations, and training systems that turn real-world work into more capable AI.",
  github: "https://github.com/fcoelhomrc",
  linkedin: "https://www.linkedin.com/in/fcoelhomrc/",
  image: "profile.jpg",
  alumniOf: "University of Porto",
  knowsAbout: [
    "AI Evaluation",
    "Reinforcement Learning Environments",
    "Post-Training",
    "Retrieval-Augmented Generation",
    "Vision-Language Models",
    "Kubernetes",
  ],
};

export const projects = [
  {
    name: "RL-Env-QC",
    description:
      "Environment-agnostic quality control for agentic RL environments and training bundles at Mutual Machines, combining live env, grader, contamination, and RLVR stress probes with zero-GPU offline stratification, bucketing, and statistical verification.",
    url: "https://mutualmachines.ai/",
    linkLabel: "Mutual Machines",
    coverImage: "diagrams/projects/rl-env-qc.svg",
    coverAlt: "RL-Env-QC architecture: Adapters (Harbor, OpenEnv, Verifiers) fan into Env Stress, Grader & Judge, Contamination, and Probes & Review, emit a hashed DatasetBundle, and feed offline Stratify, Auto-Bucket, and Eval Card verification.",
    tags: [
      "Python",
      "RL Environments",
      "AI Evaluation",
      "Agentic Benchmarks",
      "Statistical Verification",
      "Docker",
      "FastAPI",
      "React",
    ],
    status: "active",
  },
  {
    name: "Data-QC",
    description:
      "Enterprise data intake, zero-egress in-country anonymisation, workflow trajectory reconstruction, structural dataset QC, and brokerage valuation pipeline upstream of RL environment construction at Mutual Machines.",
    url: "https://mutualmachines.ai/data-partners",
    linkLabel: "Mutual Machines",
    coverImage: "diagrams/projects/data-qc.svg",
    coverAlt: "Data-QC two-zone pipeline: raw partner records pass zero-egress perimeter de-identification and empirical re-identification audits before trajectory reconstruction, quality auditing, and deal dossier valuation.",
    tags: [
      "Python",
      "Data Brokerage",
      "Privacy Engineering",
      "De-identification",
      "LGPD / HIPAA",
      "Data Quality",
      "FastAPI",
      "Terraform",
    ],
    status: "active",
  },
  {
    name: "Personal AI Assistant",
    description:
      "A self-hosted AI assistant on my Kubernetes homelab that triages my email, drafts replies, and answers questions over my mail and notes through MCP tools, with local LLMs and every run traced and evaluated.",
    privateLabel: "Private / homelab build",
    coverImage: "diagrams/projects/personal-ai-assistant.svg",
    coverAlt: "Personal AI assistant on a k3s homelab: Proton Mail and Obsidian Vault expose MCP tools to an agent that wakes a local Qwen LLM on a shared GPU and exports OpenTelemetry traces to MLflow.",
    tags: [
      "Python",
      "LLM Agents",
      "Model Context Protocol (MCP)",
      "vLLM",
      "llama.cpp",
      "Kubernetes",
      "MLflow",
      "OpenTelemetry",
      "Model Evaluation",
    ],
    status: "active",
  },
  {
    name: "Humanoid Robot Evaluation Suite",
    description:
      "An evaluation suite for humanoid robots that uses vision-language models to automatically score task success and execution quality from video and sensor data.",
    privateLabel: "Private research build",
    coverImage: "diagrams/projects/humanoid-robot-eval.svg",
    coverAlt: "Humanoid robot evaluation pipeline: video and sensor streams feed a vision-language model scorer, producing task scores and traces that refine LoRA and GRPO policies on GCP GPUs.",
    tags: [
      "Python",
      "PyTorch",
      "Hugging Face Transformers",
      "Vision-Language Models",
      "LoRA / SFT",
      "GRPO",
      "MLOps",
      "Google Cloud (GCP)",
      "Docker",
    ],
    status: "completed",
  },
  {
    name: "Self-Hosted Media Stack",
    description:
      "A Kubernetes-managed media server for my homelab, combining Jellyfin with an automated request, library management, and download stack.",
    repository: "https://github.com/fcoelhomrc/jellyfin-media-server",
    coverImage: "diagrams/projects/self-hosted-media-stack.svg",
    coverAlt: "Self-hosted media stack on k3s: viewer requests in Seerr trigger Sonarr, Radarr, and Prowlarr to fetch through a WireGuard VPN into one shared hardlinked volume streamed by Jellyfin.",
    tags: [
      "Kubernetes",
      "Docker",
      "Container Orchestration",
      "Infrastructure as Code",
      "Linux",
      "Networking",
      "DevOps",
    ],
    status: "completed",
  },
  {
    name: "Scientific Paper Semantic Search",
    description:
      "A retrieval pipeline for scientific papers that automates PDF ingestion, OCR, document chunking, embedding, and semantic search.",
    repository: "https://github.com/fcoelhomrc/papers-please",
    coverImage: "diagrams/projects/scientific-paper-search.svg",
    coverAlt: "Scientific paper semantic search pipeline: arXiv PDFs are OCR-parsed into 256-token chunks and indexed in Postgres and a vector database, then queried via BM25 and dense reciprocal rank fusion behind FastAPI.",
    tags: [
      "Python",
      "Retrieval-Augmented Generation (RAG)",
      "Semantic Search",
      "NLP",
      "Embeddings",
      "Vector Databases",
      "Document AI / OCR",
      "FastAPI",
      "PostgreSQL",
      "Docker",
    ],
    status: "completed",
  },
  {
    name: "Automated Product Tagging",
    description:
      "A prototype for extracting structured marketplace attributes from listing images and text, with dataset collection and labeling workflows plus local VLM experiments.",
    repository: "https://github.com/fcoelhomrc/autotagging",
    coverImage: "diagrams/projects/automated-product-tagging.svg",
    coverAlt: "Automated product tagging pipeline: marketplace listing photos and text pass through dataset curation and a local vision-language model to emit validated structured JSON attributes scored against labeled benchmarks.",
    tags: [
      "Python",
      "Computer Vision",
      "Vision-Language Models",
      "Multimodal AI",
      "Structured Outputs",
      "PyTorch",
      "Hugging Face Transformers",
      "Data Pipelines",
      "Model Evaluation",
    ],
    status: "completed",
  },
  {
    name: "Image Classification Serving Pipeline",
    description:
      "An end-to-end pipeline for training, tracking, promoting, containerizing, and deploying image classification models behind an inference API on AWS.",
    repository: "https://github.com/fcoelhomrc/ml-model-serving",
    coverImage: "diagrams/projects/image-classification-serving.svg",
    coverAlt: "End-to-end image classification serving pipeline: PyTorch training logs models to MLflow, CI builds Docker images, and Terraform plus Ansible deploy a FastAPI inference service on AWS.",
    tags: [
      "Python",
      "PyTorch",
      "MLOps",
      "Model Serving",
      "MLflow",
      "FastAPI",
      "Docker",
      "AWS",
      "Terraform",
      "Ansible",
      "CI/CD",
    ],
    status: "completed",
  },
  {
    name: "Chemotherapy Response Prediction from CT",
    description:
      "A vision transformer model that predicts how ovarian cancer patients will respond to chemotherapy from the CT scan taken before treatment, combined with clinical markers. Published in IJCARS 2026.",
    privateLabel: "Published in IJCARS 2026",
    coverImage: "diagrams/projects/chemo-response-prediction.svg",
    coverAlt: "Chemotherapy response prediction architecture: pre-treatment CT scans pass through a Vision Transformer and combine with clinical markers in an MLP fusion head to predict patient treatment response.",
    tags: [
      "Python",
      "PyTorch",
      "Vision Transformers",
      "Hugging Face Transformers",
      "Medical Imaging",
      "Computer Vision",
      "Multimodal Learning",
      "Model Evaluation",
      "Weights & Biases",
    ],
    status: "completed",
  },
  {
    name: "Multimodal Survival Modeling Pipeline",
    description:
      "A multimodal model that combines MRI, pathology slides, and clinical records to predict patient outcomes over time. It placed 5th of 22 teams in the CHIMERA 2025 challenge.",
    repository: "https://github.com/fcoelhomrc/chimera",
    coverImage: "diagrams/projects/multimodal-survival-modeling.svg",
    coverAlt: "Multimodal survival modeling pipeline from CHIMERA 2025: MRI scans, pathology slides, and clinical records pass through modality encoders and late fusion to predict patient survival over time.",
    tags: [
      "Python",
      "PyTorch",
      "Multimodal Learning",
      "Deep Learning",
      "Computer Vision",
      "Survival Analysis",
      "Medical Imaging",
      "Feature Fusion",
      "Hydra",
      "Weights & Biases",
      "Docker",
    ],
    status: "completed",
  },
] satisfies Array<{
  name: string;
  description: string;
  repository?: string;
  url?: string;
  linkLabel?: string;
  privateLabel?: string;
  coverImage?: string;
  coverAlt?: string;
  tags: string[];
  status: "active" | "completed";
}>;
